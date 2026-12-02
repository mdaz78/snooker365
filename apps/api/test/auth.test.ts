import { getMigrations } from 'better-auth/db/migration';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { appAuth, appOrigins, migrateAuth } from '../src/auth.ts';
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
