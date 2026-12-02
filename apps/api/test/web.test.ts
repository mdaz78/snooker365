import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { programme } from '../src/programme/index.ts';
import { createSqliteProgressStore } from '../src/progress/sqlite-store.ts';
import { fakeAuth } from './fake-auth.ts';
import { memoryPlayStore } from './memory-play-store.ts';

const webRoot = mkdtempSync(path.join(tmpdir(), 'snooker365-web-'));
writeFileSync(path.join(webRoot, 'index.html'), '<title>Snooker 365</title>');
afterAll(() => rmSync(webRoot, { recursive: true, force: true }));

const app = createApp({
  programme,
  progressStore: createSqliteProgressStore(':memory:'),
  playStore: memoryPlayStore(),
  auth: fakeAuth,
  webRoot,
});

describe('serving the web app', () => {
  it.each(['/', '/weeks/7/results'])('answers %s with the web app', async (url) => {
    const response = await request(app).get(url).expect(200);
    expect(response.text).toContain('Snooker 365');
  });

  it('still answers unknown API paths with a 404', async () => {
    await request(app).get('/api/nothing').expect(404, { error: 'Not found' });
  });
});
