import request from 'supertest';
import { viewCompetition, type CompetitionDetail } from '@snooker365/shared';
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
});

async function befriend(a: string, b: string) {
  const { inviteCode } = (await as(a).get('/me')).body;
  await as(b).post(`/invites/${inviteCode}/accept`).expect(204);
}

const FOUR = ['alice', 'bob', 'cara', 'dan'];

async function create(format: string, playerIds = FOUR, bestOf = 1) {
  return (await as('alice').post('/competitions', { format, playerIds, bestOf }).expect(201))
    .body as CompetitionDetail;
}

/** Wins a single-frame game for its first player by conceding it as the second. */
async function finish(gameId: string, by = 'alice') {
  const game = (await as(by).get(`/games/${gameId}`)).body;
  // The breaker concedes, so the other player wins.
  await as(by)
    .post(`/games/${gameId}/shots`, { shot: { type: 'concede' }, version: game.version })
    .expect(200);
}

describe.each(playStores)('competitions with %s', (_name, open) => {
  beforeEach(async () => {
    const opened = open();
    close = opened.close;
    app = createApp({
      programme,
      progressStore: createSqliteProgressStore(':memory:'),
      playStore: opened.store,
      auth: fakeAuth,
    });
    for (const friend of ['bob', 'cara', 'dan']) await befriend('alice', friend);
    await as('erin').get('/me');
  });
  afterEach(() => close());

  it('draws a round robin of friends, with every match ready', async () => {
    const { competition, games } = await create('roundRobin');
    expect(competition.players.map((p) => p.id).sort()).toEqual(FOUR);
    expect(games).toEqual([]);
    expect(viewCompetition(competition, games).ready).toHaveLength(6);
  });

  it('refuses a format that does not suit the group, strangers and repeats', async () => {
    await as('alice')
      .post('/competitions', { format: 'groups', playerIds: FOUR, bestOf: 1 })
      .expect(400);
    await as('alice')
      .post('/competitions', { format: 'knockout', playerIds: ['alice', 'bob', 'erin'], bestOf: 1 })
      .expect(400);
    await as('alice')
      .post('/competitions', { format: 'knockout', playerIds: ['alice', 'bob', 'bob'], bestOf: 1 })
      .expect(400);
  });

  it('plays a knockout through to a champion', async () => {
    let { competition, games } = await create('knockout');
    for (let round = 0; round < 2; round++) {
      for (const fixture of viewCompetition(competition, games).ready) {
        const game = (
          await as('alice')
            .post(`/competitions/${competition.id}/fixtures/${fixture.key}`)
            .expect(201)
        ).body;
        expect(game.competitionId).toBe(competition.id);
        await finish(game.id);
      }
      ({ competition, games } = (await as('alice').get(`/competitions/${competition.id}`)).body);
    }
    expect(viewCompetition(competition, games).champion).toEqual(expect.any(String));
    const list = (await as('bob').get('/competitions')).body;
    expect(list).toMatchObject([{ id: competition.id, format: 'knockout', finished: true }]);
  });

  it('will not start a match twice, or one that is not ready', async () => {
    const { competition, games } = await create('knockout');
    const [first] = viewCompetition(competition, games).ready;
    await as('alice').post(`/competitions/${competition.id}/fixtures/${first!.key}`).expect(201);
    await as('alice').post(`/competitions/${competition.id}/fixtures/${first!.key}`).expect(400);
    await as('alice').post(`/competitions/${competition.id}/fixtures/k2-1`).expect(400);
  });

  it('adds frames to an evening tally and keeps the table', async () => {
    const { competition } = await create('tally', ['alice', 'bob', 'cara']);
    expect(competition.bestOf).toBe(1);
    const game = (
      await as('bob')
        .post(`/competitions/${competition.id}/frames`, { playerIds: ['bob', 'cara'] })
        .expect(201)
    ).body;
    await finish(game.id, 'bob');
    const detail = (await as('cara').get(`/competitions/${competition.id}`)).body;
    const table = viewCompetition(detail.competition, detail.games).tables[0]!.standings;
    expect(table[0]).toMatchObject({ playerId: 'cara', won: 1 });
    await as('bob')
      .post(`/competitions/${competition.id}/frames`, { playerIds: ['bob', 'dan'] })
      .expect(400);
  });

  it('hides a competition from strangers', async () => {
    const { competition } = await create('roundRobin');
    await as('erin').get(`/competitions/${competition.id}`).expect(404);
    expect((await as('erin').get('/competitions')).body).toEqual([]);
  });
});
