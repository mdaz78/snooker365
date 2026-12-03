import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { programme } from '../src/programme/index.ts';
import { createSqliteProgressStore } from '../src/progress/sqlite-store.ts';
import { fakeAuth } from './fake-auth.ts';
import { memoryPlayStore } from './memory-play-store.ts';

const app = createApp({
  programme,
  progressStore: createSqliteProgressStore(':memory:'),
  playStore: memoryPlayStore(),
  auth: fakeAuth,
});

describe('weeks API', () => {
  it('lists every week without its sessions', async () => {
    const response = await request(app).get('/api/weeks').expect(200);
    expect(response.body).toHaveLength(52);
    expect(response.body[0]).toMatchObject({ number: 1, isTestWeek: false });
    expect(response.body[0]).not.toHaveProperty('sessions');
  });

  it('returns one week in full', async () => {
    const response = await request(app).get('/api/weeks/7').expect(200);
    expect(response.body).toMatchObject({ number: 7, title: 'The stun shot' });
    expect(response.body.sessions).toHaveLength(3);
  });

  it.each(['0', '53', 'abc', '1.5'])('answers 404 for week "%s"', async (week) => {
    await request(app).get(`/api/weeks/${week}`).expect(404, { error: 'Week not found' });
  });

  it('raises break targets for a higher highest break', async () => {
    const asWritten = await request(app).get('/api/weeks/13').expect(200);
    const raised = await request(app).get('/api/weeks/13?highestBreak=35').expect(200);
    const gate = (week: { sessions: { drills: { name: string; pass?: { min: number } }[] }[] }) =>
      week.sessions[2]!.drills.find((drill) => drill.name === 'Test: Gate high break')!.pass!.min;
    expect(gate(asWritten.body)).toBe(30);
    expect(gate(raised.body)).toBe(45);

    const list = await request(app).get('/api/weeks?highestBreak=35').expect(200);
    expect(list.body[12]).toMatchObject({ number: 13, breakTarget: 45 });
  });

  it.each(['-1', '148', '2.5', 'many', ''])('answers 400 for highestBreak "%s"', async (value) => {
    await request(app)
      .get(`/api/weeks/13?highestBreak=${value}`)
      .expect(400, { error: 'highestBreak must be a whole number from 0 to 147' });
  });

  it('answers unknown API paths with JSON', async () => {
    await request(app).get('/api/nothing').expect(404, { error: 'Not found' });
  });
});
