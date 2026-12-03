import { DatabaseSync } from 'node:sqlite';
import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
import { toNodeHandler } from 'better-auth/node';
import express from 'express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { appAuth, appOrigins, guestSignIn, migrateAuth, type MoveGuest } from '../src/auth.ts';
import { programme } from '../src/programme/index.ts';
import { openStorage } from '../src/storage.ts';

// The real Better Auth, on a SQLite database in memory.
const storage = openStorage({
  DATABASE_PATH: ':memory:',
  BETTER_AUTH_URL: 'http://localhost:3000',
  BETTER_AUTH_SECRET: 'a-test-secret-that-is-at-least-32-characters',
  GOOGLE_CLIENT_ID: 'test-client-id',
  GOOGLE_CLIENT_SECRET: 'test-client-secret',
});
const app = createApp({ programme, ...storage, auth: appAuth(storage.auth) });

beforeAll(() => migrateAuth(storage.auth));
afterAll(() => storage.progressStore.close());

describe('authentication', () => {
  it('creates every table it needs', async () => {
    const { toBeCreated, toBeAdded } = await getMigrations(storage.auth.options);
    expect([...toBeCreated, ...toBeAdded]).toEqual([]);
  });

  it('answers under /api/auth', async () => {
    await request(app).get('/api/auth/ok').expect(200, { ok: true });
  });

  it('starts Google sign-in with this app as the return address', async () => {
    const response = await request(app)
      .post('/api/auth/sign-in/social')
      .send({ provider: 'google', callbackURL: '/' })
      .expect(200);
    const url = new URL(response.body.url);
    expect(url.hostname).toBe('accounts.google.com');
    expect(url.searchParams.get('redirect_uri')).toBe(
      'http://localhost:3000/api/auth/callback/google',
    );
  });

  it('turns away progress requests without a session', async () => {
    await request(app).get('/api/progress').expect(401);
    await request(app)
      .get('/api/progress')
      .set('cookie', 'better-auth.session_token=forged')
      .expect(401);
  });

  it('keeps the programme public', async () => {
    await request(app).get('/api/weeks').expect(200);
  });
});

describe('the sign-in return address on preview deployments', () => {
  const preview = openStorage({
    DATABASE_PATH: ':memory:',
    BETTER_AUTH_ALLOWED_HOSTS: 'snooker365-*.vercel.app',
    BETTER_AUTH_SECRET: 'a-test-secret-that-is-at-least-32-characters',
    GOOGLE_CLIENT_ID: 'test-client-id',
    GOOGLE_CLIENT_SECRET: 'test-client-secret',
  });
  const previewApp = createApp({ programme, ...preview, auth: appAuth(preview.auth) });

  beforeAll(() => migrateAuth(preview.auth));
  afterAll(() => preview.progressStore.close());

  const startSignIn = (host: string) =>
    request(previewApp)
      .post('/api/auth/sign-in/social')
      .set('host', host)
      .send({ provider: 'google', callbackURL: '/' });

  it('follows an allowed host', async () => {
    const response = await startSignIn('snooker365-git-x-team.vercel.app').expect(200);
    expect(new URL(response.body.url).searchParams.get('redirect_uri')).toBe(
      'https://snooker365-git-x-team.vercel.app/api/auth/callback/google',
    );
  });

  it('refuses any other host', async () => {
    const response = await startSignIn('evil.example.com');
    expect(response.status).toBeGreaterThanOrEqual(400);
  });
});

describe('signing in from the phone app', () => {
  const startSignIn = (callbackURL: string) =>
    request(app).post('/api/auth/sign-in/social').send({ provider: 'google', callbackURL });

  it('returns to the app', async () => {
    const response = await startSignIn('snooker365:///').expect(200);
    expect(new URL(response.body.url).hostname).toBe('accounts.google.com');
  });

  // Better Auth turns away other return addresses itself, but not while tests run, so the list of
  // trusted addresses is what is checked here.
  it('trusts Expo Go only while developing', () => {
    expect(appOrigins({ NODE_ENV: 'development' })).toContain('exp://**');
    expect(appOrigins({ NODE_ENV: 'production', VERCEL_ENV: 'preview' })).toContain('exp://**');
    expect(appOrigins({ NODE_ENV: 'production', VERCEL_ENV: 'production' })).toEqual([
      'snooker365://',
    ]);
  });
});

/** The session cookie from a Better Auth answer, to send with the next request. */
const cookieFrom = (response: request.Response) =>
  ([response.headers['set-cookie']].flat() as string[]).map((c) => c.split(';')[0]).join('; ');

describe('trying the app as a guest', () => {
  it('gives a guest a session that saves progress and plays, but cannot make friends', async () => {
    const started = await request(app).post('/api/auth/sign-in/anonymous').expect(200);
    const cookie = cookieFrom(started);

    const session = await request(app).get('/api/auth/get-session').set('cookie', cookie);
    expect(session.body.user).toMatchObject({ name: 'Guest', isAnonymous: true });

    await request(app)
      .put('/api/progress/highest-break')
      .set('cookie', cookie)
      .send({ highestBreak: 25 })
      .expect(204);
    expect((await request(app).get('/api/progress').set('cookie', cookie)).body.highestBreak).toBe(
      25,
    );
    await request(app)
      .post('/api/play/guests')
      .set('cookie', cookie)
      .send({ name: 'Dave' })
      .expect(201);
    await request(app)
      .post('/api/play/invites/nosuchcode/accept')
      .set('cookie', cookie)
      .expect(404);
  });

  it('hands the guest and the new account to the move when the guest signs in', async () => {
    // The same guest plugin, with email sign-up standing in for Google: both end in a new session,
    // which is what makes Better Auth link the guest.
    const moveGuest = vi.fn<MoveGuest>(async () => {});
    const auth = betterAuth({
      database: new DatabaseSync(':memory:'),
      baseURL: 'http://localhost:3000',
      secret: 'a-test-secret-that-is-at-least-32-characters',
      emailAndPassword: { enabled: true },
      plugins: [guestSignIn(moveGuest)],
    });
    await migrateAuth(auth as never);
    const server = express().all('/api/auth/*splat', toNodeHandler(auth));

    const guest = await request(server).post('/api/auth/sign-in/anonymous').expect(200);
    const signedUp = await request(server)
      .post('/api/auth/sign-up/email')
      .set('cookie', cookieFrom(guest))
      .send({ email: 'alice@example.com', password: 'a-long-password', name: 'Alice' })
      .expect(200);

    expect(moveGuest).toHaveBeenCalledWith(guest.body.user.id, {
      id: signedUp.body.user.id,
      name: 'Alice',
      image: null,
      isGuest: false,
    });
  });
});
