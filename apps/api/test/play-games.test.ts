import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { programme } from '../src/programme/index.ts';
import { createSqliteProgressStore } from '../src/progress/sqlite-store.ts';
import { TEST_USER_HEADER, fakeAuth } from './fake-auth.ts';
import { playStores } from './play-stores.ts';

let app: ReturnType<typeof createApp>;
let close: () => Promise<void>;

const as = (id: string) => ({
  get: (url: string) => request(app).get(`/api/play${url}`).set(TEST_USER_HEADER, id),
  post: (url: string, body?: object) =>
    request(app).post(`/api/play${url}`).set(TEST_USER_HEADER, id).send(body),
  put: (url: string, body: object) =>
    request(app).put(`/api/play${url}`).set(TEST_USER_HEADER, id).send(body),
  delete: (url: string) => request(app).delete(`/api/play${url}`).set(TEST_USER_HEADER, id),
});

async function befriend(a: string, b: string) {
  const { inviteCode } = (await as(a).get('/me')).body;
  await as(b).post(`/invites/${inviteCode}/accept`).expect(204);
}

async function newGame(bestOf = 1) {
  return (
    await as('alice')
      .post('/games', { playerIds: ['alice', 'bob'], bestOf })
      .expect(201)
  ).body;
}

describe.each(playStores)('games with %s', (_name, open) => {
  beforeEach(async () => {
    const opened = open();
    close = opened.close;
    app = createApp({
      programme,
      progressStore: createSqliteProgressStore(':memory:'),
      playStore: opened.store,
      auth: fakeAuth,
    });
    await befriend('alice', 'bob');
    // Cara is Bob's friend, not Alice's; Dan knows nobody.
    await befriend('bob', 'cara');
    await as('dan').get('/me');
  });
  afterEach(() => close());

  it('starts a game with a friend, scored by whoever started it', async () => {
    const game = await newGame(3);
    expect(game).toMatchObject({
      players: [
        { id: 'alice', name: 'alice' },
        { id: 'bob', name: 'bob' },
      ],
      bestOf: 3,
      scorerId: 'alice',
      shots: [],
      version: 0,
    });
  });

  it('only starts games between you and friends', async () => {
    await as('alice')
      .post('/games', { playerIds: ['alice', 'dan'], bestOf: 1 })
      .expect(400);
    await as('alice')
      .post('/games', { playerIds: ['alice', 'alice'], bestOf: 1 })
      .expect(400);
    await as('alice')
      .post('/games', { playerIds: ['alice', 'bob'], bestOf: 2 })
      .expect(400);
  });

  it('records shots in order and refuses one that cannot happen', async () => {
    const { id } = await newGame();
    const first = await as('alice')
      .post(`/games/${id}/shots`, { shot: { type: 'pot', ball: 'red' }, version: 0 })
      .expect(200);
    expect(first.body.version).toBe(1);

    await as('alice')
      .post(`/games/${id}/shots`, { shot: { type: 'pot', ball: 'red' }, version: 1 })
      .expect(400, { error: 'The red is not on' });
  });

  it('refuses a change made on an old version', async () => {
    const { id } = await newGame();
    await as('alice').post(`/games/${id}/shots`, { shot: { type: 'miss' }, version: 0 });
    await as('alice')
      .post(`/games/${id}/shots`, { shot: { type: 'miss' }, version: 0 })
      .expect(409);
  });

  it('undoes the last shot', async () => {
    const { id } = await newGame();
    await as('alice').post(`/games/${id}/shots`, {
      shot: { type: 'pot', ball: 'red' },
      version: 0,
    });
    const undone = await as('alice').post(`/games/${id}/undo`, { version: 1 }).expect(200);
    expect(undone.body).toMatchObject({ shots: [], version: 2 });
    await as('alice').post(`/games/${id}/undo`, { version: 2 }).expect(400);
  });

  it('lets players and their friends watch, and only the scorer score', async () => {
    const { id } = await newGame();
    await as('bob').get(`/games/${id}`).expect(200);
    await as('cara').get(`/games/${id}`).expect(200);
    await as('dan').get(`/games/${id}`).expect(404);
    await as('bob')
      .post(`/games/${id}/shots`, { shot: { type: 'miss' }, version: 0 })
      .expect(403);
  });

  it('answers a watcher with no content when nothing has changed', async () => {
    const { id } = await newGame();
    await as('bob').get(`/games/${id}?since=0`).expect(204);
    await as('alice').post(`/games/${id}/shots`, { shot: { type: 'miss' }, version: 0 });
    expect((await as('bob').get(`/games/${id}?since=0`).expect(200)).body.version).toBe(1);
  });

  it('hands scoring to the other player', async () => {
    const { id } = await newGame();
    await as('alice').put(`/games/${id}/scorer`, { scorerId: 'dan', version: 0 }).expect(400);
    await as('alice').put(`/games/${id}/scorer`, { scorerId: 'bob', version: 0 }).expect(200);
    await as('bob')
      .post(`/games/${id}/shots`, { shot: { type: 'miss' }, version: 1 })
      .expect(200);
    await as('alice')
      .post(`/games/${id}/shots`, { shot: { type: 'miss' }, version: 2 })
      .expect(403);
  });

  it('lists live games, then finished ones as recent', async () => {
    const { id } = await newGame();
    let lists = (await as('bob').get('/games')).body;
    expect(lists.live).toHaveLength(1);
    expect((await as('cara').get('/games')).body.live).toHaveLength(1);
    expect((await as('dan').get('/games')).body.live).toHaveLength(0);

    await as('alice').post(`/games/${id}/shots`, { shot: { type: 'concede' }, version: 0 });
    lists = (await as('bob').get('/games')).body;
    expect(lists.live).toHaveLength(0);
    expect(lists.recent).toEqual([expect.objectContaining({ id, framesWon: [0, 1], winner: 1 })]);
    // A friend's finished game is theirs, not Cara's.
    expect((await as('cara').get('/games')).body.recent).toHaveLength(0);
  });

  it('deletes a game for the scorer or a player, and no one else', async () => {
    const live = await newGame();
    // Cara can watch, as Bob's friend, but not delete.
    await as('cara').delete(`/games/${live.id}`).expect(403);
    await as('dan').delete(`/games/${live.id}`).expect(404);
    await as('alice').delete(`/games/${live.id}`).expect(204);
    await as('alice').get(`/games/${live.id}`).expect(404);
    expect((await as('bob').get('/games')).body).toEqual({ live: [], recent: [] });

    const finished = await newGame();
    await as('alice')
      .post(`/games/${finished.id}/shots`, { shot: { type: 'concede' }, version: 0 })
      .expect(200);
    await as('bob').delete(`/games/${finished.id}`).expect(204);
    expect((await as('alice').get('/stats')).body).toMatchObject({ played: 0 });
  });

  it('keeps tournament games', async () => {
    const { competition } = (
      await as('alice')
        .post('/competitions', { format: 'tally', playerIds: ['alice', 'bob'], bestOf: 1 })
        .expect(201)
    ).body;
    const game = (
      await as('alice')
        .post(`/competitions/${competition.id}/frames`, { playerIds: ['alice', 'bob'] })
        .expect(201)
    ).body;
    await as('alice').delete(`/games/${game.id}`).expect(400);
  });
});

describe.each(playStores)('match stats with %s', (_name, open) => {
  beforeEach(async () => {
    const opened = open();
    close = opened.close;
    app = createApp({
      programme,
      progressStore: createSqliteProgressStore(':memory:'),
      playStore: opened.store,
      auth: fakeAuth,
    });
    await befriend('alice', 'bob');
  });
  afterEach(() => close());

  it('gives your record in finished games', async () => {
    const game = await newGame();
    await as('alice')
      .post(`/games/${game.id}/shots`, { shot: { type: 'concede' }, version: 0 })
      .expect(200);
    expect((await as('bob').get('/stats')).body).toMatchObject({
      played: 1,
      won: 1,
      form: ['won'],
      headToHead: [{ opponent: { id: 'alice' }, won: 1, lost: 0 }],
    });
    expect((await as('alice').get('/stats')).body).toMatchObject({ played: 1, won: 0 });
  });
});
