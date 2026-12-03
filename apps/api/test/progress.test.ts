import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { programme } from '../src/programme/index.ts';
import { createPostgresProgressStore } from '../src/progress/postgres-store.ts';
import { createSqliteProgressStore } from '../src/progress/sqlite-store.ts';
import type { ProgressStore } from '../src/progress/store.ts';
import { TEST_USER_HEADER, fakeAuth } from './fake-auth.ts';
import { memoryPlayStore } from './memory-play-store.ts';

const ALICE = 'alice-account-id';
const BOB = 'bob-account-id';
const SCORE_URL = '/api/progress/weeks/2/sessions/s2/drills/a';
const LOG = { completed: true, minutes: 52, difficulty: 'Just right', notes: 'Felt good' };

// PGlite is PostgreSQL compiled to WebAssembly, so the Postgres store's SQL runs for real.
const stores: [string, () => ProgressStore][] = [
  ['SQLite', () => createSqliteProgressStore(':memory:')],
  [
    'PostgreSQL',
    () => {
      const db = new PGlite();
      return createPostgresProgressStore(db, () => db.close());
    },
  ],
];

let app: ReturnType<typeof createApp>;
let store: ProgressStore;

const as = (player: string) => ({
  get: () => request(app).get('/api/progress').set(TEST_USER_HEADER, player),
  put: (url: string, body: object) =>
    request(app).put(url).set(TEST_USER_HEADER, player).send(body),
  delete: (url: string) => request(app).delete(url).set(TEST_USER_HEADER, player),
});

describe.each(stores)('progress API with %s', (_name, openStore) => {
  beforeEach(() => {
    store = openStore();
    app = createApp({
      programme,
      progressStore: store,
      playStore: memoryPlayStore(),
      auth: fakeAuth,
    });
  });

  afterEach(() => store.close());

  it('starts empty', async () => {
    await as(ALICE).get().expect(200, { scores: {}, sessions: {} });
  });

  it('keeps the highest break, which is missing until it is set', async () => {
    await as(ALICE).put('/api/progress/highest-break', { highestBreak: 35 }).expect(204);
    await as(ALICE).put('/api/progress/highest-break', { highestBreak: 42 }).expect(204);
    await as(ALICE).get().expect(200, { scores: {}, sessions: {}, highestBreak: 42 });
    await as(BOB).get().expect(200, { scores: {}, sessions: {} });
  });

  it.each([{ highestBreak: 148 }, { highestBreak: -1 }, { highestBreak: 'lots' }, {}])(
    'rejects highest break %j',
    async (body) => {
      await as(ALICE).put('/api/progress/highest-break', body).expect(400);
    },
  );

  it('is never cached', async () => {
    await as(ALICE).get().expect('cache-control', 'no-store');
  });

  it('saves, replaces and clears a score', async () => {
    await as(ALICE).put(SCORE_URL, { value: 12 }).expect(204);
    await as(ALICE).put(SCORE_URL, { value: 14 }).expect(204);
    expect((await as(ALICE).get()).body.scores).toEqual({ 'w2.s2.a': 14 });

    await as(ALICE).put(SCORE_URL, { value: null }).expect(204);
    expect((await as(ALICE).get()).body.scores).toEqual({});
  });

  it('saves a session log', async () => {
    await as(ALICE).put('/api/progress/weeks/2/sessions/s2', LOG).expect(204);
    expect((await as(ALICE).get()).body.sessions).toEqual({ 'w2.s2': LOG });
  });

  it('keeps players apart', async () => {
    await as(ALICE).put(SCORE_URL, { value: 12 }).expect(204);
    await as(BOB).get().expect(200, { scores: {}, sessions: {} });
  });

  it('resets one week for one player', async () => {
    await as(ALICE).put(SCORE_URL, { value: 12 });
    await as(ALICE).put('/api/progress/weeks/2/sessions/s2', LOG);
    await as(ALICE).put('/api/progress/weeks/3/sessions/s2/drills/a', { value: 3 });
    await as(BOB).put(SCORE_URL, { value: 7 });

    await as(ALICE).delete('/api/progress/weeks/2').expect(204);

    expect((await as(ALICE).get()).body).toEqual({ scores: { 'w3.s2.a': 3 }, sessions: {} });
    expect((await as(BOB).get()).body.scores).toEqual({ 'w2.s2.a': 7 });
  });

  it('requires a signed-in player', async () => {
    await request(app)
      .get('/api/progress')
      .expect(401, { error: 'Sign in to see and save progress' });
    await request(app).put(SCORE_URL).send({ value: 1 }).expect(401);
  });

  it.each([
    ['above the drill maximum', { value: 31 }],
    ['negative', { value: -1 }],
    ['fractional', { value: 1.5 }],
    ['not a number', { value: '3' }],
    ['missing', {}],
  ])('rejects a score that is %s', async (_case, body) => {
    await as(ALICE).put(SCORE_URL, body).expect(400);
  });

  it('rejects an incomplete session log', async () => {
    await as(ALICE).put('/api/progress/weeks/2/sessions/s2', { completed: true }).expect(400);
  });

  it('rejects malformed JSON', async () => {
    await request(app)
      .put(SCORE_URL)
      .set(TEST_USER_HEADER, ALICE)
      .set('content-type', 'application/json')
      .send('{')
      .expect(400);
  });

  it.each([
    '/api/progress/weeks/99/sessions/s1/drills/a',
    '/api/progress/weeks/2/sessions/s9/drills/a',
    '/api/progress/weeks/2/sessions/s1/drills/zz',
  ])('answers 404 for %s', async (url) => {
    await as(ALICE).put(url, { value: 1 }).expect(404);
  });
});

describe('SQLite store', () => {
  it('keeps progress after a restart', async () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'snooker365-'));
    const file = path.join(directory, 'progress.db');
    try {
      const first = createSqliteProgressStore(file);
      await first.saveScore(ALICE, { week: 1, sessionId: 's1', drillId: 'break' }, 19);
      await first.close();

      const second = createSqliteProgressStore(file);
      expect((await second.getProgress(ALICE)).scores).toEqual({ 'w1.s1.break': 19 });
      await second.close();
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
