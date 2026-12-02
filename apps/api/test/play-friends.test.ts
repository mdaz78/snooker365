import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { programme } from '../src/programme/index.ts';
import { createSqliteProgressStore } from '../src/progress/sqlite-store.ts';
import { TEST_NAME_HEADER, TEST_USER_HEADER, fakeAuth } from './fake-auth.ts';
import { playStores } from './play-stores.ts';

let app: ReturnType<typeof createApp>;
let close: () => Promise<void>;

const as = (id: string, name = id) => {
  const signed = (r: request.Test) => r.set(TEST_USER_HEADER, id).set(TEST_NAME_HEADER, name);
  return {
    get: (url: string) => signed(request(app).get(`/api/play${url}`)),
    post: (url: string) => signed(request(app).post(`/api/play${url}`)),
    delete: (url: string) => signed(request(app).delete(`/api/play${url}`)),
  };
};

describe.each(playStores)('friends with %s', (_name, open) => {
  beforeEach(() => {
    const opened = open();
    close = opened.close;
    app = createApp({
      programme,
      progressStore: createSqliteProgressStore(':memory:'),
      playStore: opened.store,
      auth: fakeAuth,
    });
  });
  afterEach(() => close());

  it('needs a signed-in player', async () => {
    await request(app).get('/api/play/me').expect(401);
  });

  it('gives each player a lasting invite code and keeps their name current', async () => {
    const first = (await as('alice', 'Alice').get('/me').expect(200)).body;
    expect(first).toMatchObject({ id: 'alice', name: 'Alice', image: null });
    expect(first.inviteCode).toMatch(/^[a-z2-9]{10}$/);

    const again = (await as('alice', 'Alice Archer').get('/me')).body;
    expect(again).toEqual({ ...first, name: 'Alice Archer' });
  });

  it('makes friends both ways through an invite link', async () => {
    const { inviteCode } = (await as('alice', 'Alice').get('/me')).body;

    const invite = (await as('bob', 'Bob').get(`/invites/${inviteCode}`).expect(200)).body;
    expect(invite).toEqual({
      from: { id: 'alice', name: 'Alice', image: null },
      isYours: false,
      alreadyFriends: false,
    });
    await as('bob', 'Bob').post(`/invites/${inviteCode}/accept`).expect(204);
    await as('bob', 'Bob').post(`/invites/${inviteCode}/accept`).expect(204);

    expect((await as('alice', 'Alice').get('/friends')).body).toEqual([
      { id: 'bob', name: 'Bob', image: null },
    ]);
    expect((await as('bob', 'Bob').get('/friends')).body).toEqual([
      { id: 'alice', name: 'Alice', image: null },
    ]);
    expect((await as('bob').get(`/invites/${inviteCode}`)).body.alreadyFriends).toBe(true);
  });

  it('refuses unknown codes and your own link', async () => {
    const { inviteCode } = (await as('alice').get('/me')).body;
    await as('bob').get('/invites/nope').expect(404);
    await as('alice').post(`/invites/${inviteCode}/accept`).expect(400);
    expect((await as('alice').get(`/invites/${inviteCode}`)).body.isYours).toBe(true);
  });

  it('removes a friend for both players', async () => {
    const { inviteCode } = (await as('alice').get('/me')).body;
    await as('bob').post(`/invites/${inviteCode}/accept`);
    await as('alice').delete('/friends/bob').expect(204);
    expect((await as('bob').get('/friends')).body).toEqual([]);
  });
});
