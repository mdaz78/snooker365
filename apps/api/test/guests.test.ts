/**
 * Guests, both kinds: someone trying the app without an account, whose data moves to the account
 * they sign in with; and a guest player, someone without the app whom a player scores for.
 */
import { DatabaseSync } from 'node:sqlite';
import { PGlite } from '@electric-sql/pglite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import type { SignedInUser } from '../src/auth.ts';
import { createPlayStore, type PlayStore } from '../src/play/store.ts';
import { programme } from '../src/programme/index.ts';
import { createPostgresProgressStore } from '../src/progress/postgres-store.ts';
import { createSqliteProgressStore } from '../src/progress/sqlite-store.ts';
import type { ProgressStore } from '../src/progress/store.ts';
import { postgresSql, sqliteSql } from '../src/sql.ts';
import { moveGuestData } from '../src/storage.ts';
import { TEST_GUEST_HEADER, TEST_NAME_HEADER, TEST_USER_HEADER, fakeAuth } from './fake-auth.ts';

/** Both stores on one database, as in production. */
const databases: [string, () => { progress: ProgressStore; play: PlayStore }][] = [
  [
    'SQLite',
    () => {
      const db = new DatabaseSync(':memory:');
      return { progress: createSqliteProgressStore(db), play: createPlayStore(sqliteSql(db)) };
    },
  ],
  [
    'PostgreSQL',
    () => {
      const db = new PGlite();
      return {
        progress: createPostgresProgressStore(db, () => db.close()),
        play: createPlayStore(postgresSql(db)),
      };
    },
  ],
];

let app: ReturnType<typeof createApp>;
let progress: ProgressStore;
let play: PlayStore;

const as = (id: string, { guest = false, name = id } = {}) => {
  const signed = (r: request.Test) => {
    const withUser = r.set(TEST_USER_HEADER, id).set(TEST_NAME_HEADER, name);
    return guest ? withUser.set(TEST_GUEST_HEADER, '1') : withUser;
  };
  return {
    get: (url: string) => signed(request(app).get(`/api${url}`)),
    post: (url: string, body?: object) => signed(request(app).post(`/api${url}`)).send(body),
    put: (url: string, body: object) => signed(request(app).put(`/api${url}`)).send(body),
    delete: (url: string) => signed(request(app).delete(`/api${url}`)),
  };
};

const account = (id: string, name = id): SignedInUser => ({
  id,
  name,
  image: null,
  isGuest: false,
});

async function befriend(a: string, b: string) {
  const { inviteCode } = (await as(a).get('/play/me')).body;
  await as(b).post(`/play/invites/${inviteCode}/accept`).expect(204);
}

async function addGuest(owner: string, name: string) {
  return (await as(owner).post('/play/guests', { name }).expect(201)).body;
}

describe.each(databases)('guests with %s', (_name, open) => {
  beforeEach(() => {
    ({ progress, play } = open());
    app = createApp({ programme, progressStore: progress, playStore: play, auth: fakeAuth });
  });
  afterEach(() => progress.close());

  describe('guest players', () => {
    it('are added by name, and only their owner sees them', async () => {
      const dave = await addGuest('alice', '  Dave  ');
      expect(dave).toMatchObject({ name: 'Dave', image: null, guest: true });
      expect(dave.id).toMatch(/^guest-/);
      expect(dave.claimCode).toMatch(/^[a-z2-9]{10}$/);

      expect((await as('alice').get('/play/guests')).body).toEqual([dave]);
      expect((await as('bob').get('/play/guests')).body).toEqual([]);
    });

    it('need a name', async () => {
      await as('alice').post('/play/guests', { name: '   ' }).expect(400);
      await as('alice')
        .post('/play/guests', { name: 'x'.repeat(41) })
        .expect(400);
    });

    it('can play a game their owner scores, but never score it', async () => {
      const dave = await addGuest('alice', 'Dave');
      const game = (
        await as('alice')
          .post('/play/games', { playerIds: ['alice', dave.id], bestOf: 1 })
          .expect(201)
      ).body;
      expect(game.players[1]).toEqual({ id: dave.id, name: 'Dave', image: null, guest: true });
      expect(game.scorerId).toBe('alice');

      const handOver = await as('alice')
        .put(`/play/games/${game.id}/scorer`, { scorerId: dave.id, version: game.version })
        .expect(400);
      expect(handOver.body.error).toMatch(/does not have the app/);
    });

    it('can play each other, and be in a tournament', async () => {
      const [dave, erin, finn] = [
        await addGuest('alice', 'Dave'),
        await addGuest('alice', 'Erin'),
        await addGuest('alice', 'Finn'),
      ];
      await as('alice')
        .post('/play/games', { playerIds: [dave.id, erin.id], bestOf: 3 })
        .expect(201);
      await as('alice')
        .post('/play/competitions', {
          format: 'roundRobin',
          playerIds: ['alice', dave.id, erin.id, finn.id],
          bestOf: 1,
        })
        .expect(201);
    });

    it('belong to their owner alone', async () => {
      await befriend('alice', 'bob');
      const dave = await addGuest('alice', 'Dave');
      await as('bob')
        .post('/play/games', { playerIds: ['bob', dave.id], bestOf: 1 })
        .expect(400);
      await as('bob').delete(`/play/guests/${dave.id}`).expect(404);
    });

    it('can be removed until they have played', async () => {
      const dave = await addGuest('alice', 'Dave');
      const erin = await addGuest('alice', 'Erin');
      await as('alice')
        .post('/play/games', { playerIds: ['alice', erin.id], bestOf: 1 })
        .expect(201);

      await as('alice').delete(`/play/guests/${dave.id}`).expect(204);
      const kept = await as('alice').delete(`/play/guests/${erin.id}`).expect(400);
      expect(kept.body.error).toMatch(/Erin has games/);
      expect(
        (await as('alice').get('/play/guests')).body.map((g: { name: string }) => g.name),
      ).toEqual(['Erin']);
    });

    it('cannot be befriended with their claim code', async () => {
      const dave = await addGuest('alice', 'Dave');
      await as('bob').get(`/play/invites/${dave.claimCode}`).expect(404);
      await as('bob').post(`/play/invites/${dave.claimCode}/accept`).expect(404);
    });
  });

  describe('claiming a guest player', () => {
    it('gives their games to the person who joins, who becomes friends with the scorer', async () => {
      const dave = await addGuest('alice', 'Dave');
      const game = (
        await as('alice')
          .post('/play/games', { playerIds: ['alice', dave.id], bestOf: 1 })
          .expect(201)
      ).body;
      await as('alice')
        .post(`/play/games/${game.id}/shots`, { shot: { type: 'pot', ball: 'red' }, version: 0 })
        .expect(200);

      const claim = (
        await as('dave-account', { name: 'Dave Davies' })
          .get(`/play/claims/${dave.claimCode}`)
          .expect(200)
      ).body;
      expect(claim).toEqual({
        guest: { id: dave.id, name: 'Dave', image: null, guest: true },
        owner: { id: 'alice', name: 'alice', image: null },
        isYours: false,
      });

      await as('dave-account', { name: 'Dave Davies' })
        .post(`/play/claims/${dave.claimCode}/accept`)
        .expect(204);

      const after = (await as('alice').get(`/play/games/${game.id}`).expect(200)).body;
      expect(after.players[1]).toEqual({ id: 'dave-account', name: 'Dave Davies', image: null });
      expect(after.shots).toHaveLength(1);
      expect((await as('alice').get('/play/friends')).body).toEqual([
        { id: 'dave-account', name: 'Dave Davies', image: null },
      ]);
      expect((await as('alice').get('/play/guests')).body).toEqual([]);
      // Their record follows them.
      expect((await as('dave-account').get('/play/stats')).body.history).toHaveLength(0);
      expect(
        (await as('dave-account').get('/play/games')).body.live.map((g: { id: string }) => g.id),
      ).toEqual([game.id]);

      // The link works once.
      await as('erin').get(`/play/claims/${dave.claimCode}`).expect(404);
    });

    it('moves tournaments too, with their draw', async () => {
      const [dave, erin] = [await addGuest('alice', 'Dave'), await addGuest('alice', 'Erin')];
      const { competition } = (
        await as('alice')
          .post('/play/competitions', {
            format: 'roundRobin',
            playerIds: ['alice', dave.id, erin.id],
            bestOf: 1,
          })
          .expect(201)
      ).body;

      await as('dave-account').post(`/play/claims/${dave.claimCode}/accept`).expect(204);

      const after = (
        await as('dave-account').get(`/play/competitions/${competition.id}`).expect(200)
      ).body;
      const ids = after.competition.players.map((p: { id: string }) => p.id);
      expect(ids).toContain('dave-account');
      expect(ids).not.toContain(dave.id);
    });

    it('is refused to the guest’s owner, to someone without an account, and to an opponent', async () => {
      await befriend('alice', 'bob');
      const dave = await addGuest('alice', 'Dave');
      expect((await as('alice').get(`/play/claims/${dave.claimCode}`)).body.isYours).toBe(true);
      await as('alice').post(`/play/claims/${dave.claimCode}/accept`).expect(400);

      const trying = await as('anon-1', { guest: true })
        .post(`/play/claims/${dave.claimCode}/accept`)
        .expect(403);
      expect(trying.body.error).toMatch(/Sign in with Google/);

      await as('alice')
        .post('/play/games', { playerIds: ['bob', dave.id], bestOf: 1 })
        .expect(201);
      await as('bob').post(`/play/claims/${dave.claimCode}/accept`).expect(400);
    });
  });

  describe('trying the app without an account', () => {
    it('saves practice and plays games with guest players, but cannot make friends', async () => {
      const anon = as('anon-1', { guest: true, name: 'Guest' });
      await anon.put('/progress/highest-break', { highestBreak: 30 }).expect(204);
      const dave = (await anon.post('/play/guests', { name: 'Dave' }).expect(201)).body;
      await anon.post('/play/games', { playerIds: ['anon-1', dave.id], bestOf: 1 }).expect(201);

      const { inviteCode } = (await as('bob').get('/play/me')).body;
      await anon.post(`/play/invites/${inviteCode}/accept`).expect(403);
    });

    it('moves everything to the account they sign in with', async () => {
      const anon = as('anon-1', { guest: true, name: 'Guest' });
      await anon.put('/progress/highest-break', { highestBreak: 30 }).expect(204);
      await anon.put('/progress/weeks/2/sessions/s2/drills/a', { value: 3 }).expect(204);
      const dave = (await anon.post('/play/guests', { name: 'Dave' }).expect(201)).body;
      const game = (
        await anon.post('/play/games', { playerIds: ['anon-1', dave.id], bestOf: 1 }).expect(201)
      ).body;

      await moveGuestData(progress, play)('anon-1', account('alice', 'Alice'));

      const alice = as('alice', { name: 'Alice' });
      const saved = (await alice.get('/progress').expect(200)).body;
      expect(saved.highestBreak).toBe(30);
      expect(saved.scores).toEqual({ 'w2.s2.a': 3 });
      const moved = (await alice.get(`/play/games/${game.id}`).expect(200)).body;
      expect(moved.scorerId).toBe('alice');
      expect(moved.players[0]).toEqual({ id: 'alice', name: 'Alice', image: null });
      expect((await alice.get('/play/guests')).body.map((g: { id: string }) => g.id)).toEqual([
        dave.id,
      ]);

      expect((await anon.get('/progress')).body).toEqual({ scores: {}, sessions: {} });
      expect((await play.players(['anon-1'])).length).toBe(0);
    });

    it('keeps what an existing account already has, filling only the gaps', async () => {
      const alice = as('alice');
      await alice.put('/progress/highest-break', { highestBreak: 50 }).expect(204);
      await alice.put('/progress/weeks/2/sessions/s2/drills/a', { value: 8 }).expect(204);

      const anon = as('anon-1', { guest: true });
      await anon.put('/progress/highest-break', { highestBreak: 20 }).expect(204);
      await anon.put('/progress/weeks/2/sessions/s2/drills/a', { value: 2 }).expect(204);
      await anon.put('/progress/weeks/3/sessions/s2/drills/a', { value: 4 }).expect(204);

      await moveGuestData(progress, play)('anon-1', account('alice'));

      const saved = (await alice.get('/progress')).body;
      expect(saved.highestBreak).toBe(50);
      expect(saved.scores).toEqual({ 'w2.s2.a': 8, 'w3.s2.a': 4 });
    });

    it('can be run again after stopping part way', async () => {
      const anon = as('anon-1', { guest: true });
      await anon.put('/progress/weeks/2/sessions/s2/drills/a', { value: 2 }).expect(204);
      const dave = (await anon.post('/play/guests', { name: 'Dave' }).expect(201)).body;
      await anon.post('/play/games', { playerIds: ['anon-1', dave.id], bestOf: 1 }).expect(201);

      const move = moveGuestData(progress, play);
      await move('anon-1', account('alice'));
      await move('anon-1', account('alice'));

      expect((await as('alice').get('/progress')).body.scores).toEqual({ 'w2.s2.a': 2 });
      const games = (await as('alice').get('/play/games')).body.live;
      expect(games).toHaveLength(1);
      expect(games[0].players[0].id).toBe('alice');
    });

    it('carries friendships over without making anyone their own friend', async () => {
      await play.addFriends('anon-1', 'bob');
      await play.addFriends('anon-1', 'alice');
      await play.addFriends('alice', 'bob');

      await play.rememberPlayer(account('bob'));
      await moveGuestData(progress, play)('anon-1', account('alice'));

      expect((await play.friends('alice')).map((f) => f.id)).toEqual(['bob']);
      expect((await play.friends('bob')).map((f) => f.id)).toEqual(['alice']);
      expect(await play.areFriends('alice', 'alice')).toBe(false);
    });
  });
});
