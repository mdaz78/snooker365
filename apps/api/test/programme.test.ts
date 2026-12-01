/** Rules every week of the programme must keep, so that content edits cannot break the app. */
import { TABLE, TOTAL_WEEKS, scoreKey } from '@snooker365/shared';
import { describe, expect, it } from 'vitest';
import { programme } from '../src/programme/index.ts';

const weeks = Array.from({ length: TOTAL_WEEKS }, (_, i) => programme.getWeek(i + 1)!);
const sessions = weeks.flatMap((week) =>
  week.sessions.map((session) => ({ week: week.number, ...session })),
);
const drills = sessions.flatMap((session) =>
  session.drills.map((drill) => ({ key: scoreKey(session.week, session.id, drill.id), ...drill })),
);

describe('programme', () => {
  it('covers 52 weeks of three sessions', () => {
    expect(programme.listWeeks().map((week) => week.number)).toEqual(weeks.map((w) => w.number));
    expect(weeks).toHaveLength(TOTAL_WEEKS);
    for (const week of weeks) expect(week.sessions.map((s) => s.id)).toEqual(['s1', 's2', 's3']);
  });

  it('tests the player at the end of each phase', () => {
    const testWeeks = weeks.filter((week) => week.isTestWeek);
    expect(testWeeks.map((w) => [w.number, w.breakTarget])).toEqual([
      [13, 30],
      [26, 45],
      [39, 65],
      [52, 100],
    ]);
  });

  it('keeps every session under an hour', () => {
    for (const session of sessions) {
      const minutes = session.drills.reduce((total, drill) => total + drill.minutes, 0);
      expect(minutes, `week ${session.week} ${session.id}`).toBeLessThan(60);
    }
  });

  it('practises a match skill in the first two sessions of every teaching week', () => {
    for (const week of weeks.filter((w) => w.number > 1 && !w.isTestWeek)) {
      const [learn, score, play] = week.sessions.map((s) => s.drills.find((d) => d.id === 'm'));
      expect(learn?.name, `week ${week.number}`).toBe(score?.name);
      expect(learn?.minutes).toBe(15);
      expect(play).toBeUndefined();
    }
  });

  it('works through every match skill during the year', () => {
    const names = drills.filter((d) => d.id === 'm').map((d) => d.name);
    expect(new Set(names).size).toBe(47);
    for (const skill of ['Long potting', 'Side', 'Safety', 'Snookers', 'Escapes']) {
      expect(names.filter((name) => name.startsWith(`${skill}: `)).length).toBeGreaterThan(0);
    }
  });

  it('tests two match skills in every gate week', () => {
    for (const week of weeks.filter((w) => w.isTestWeek)) {
      const tests = week.sessions[2]!.drills.filter((d) => d.id.startsWith('tm'));
      expect(tests, `week ${week.number}`).toHaveLength(2);
      for (const test of tests) expect(test.pass?.type).toBe('score');
    }
  });

  it('gives every drill a unique score key', () => {
    expect(new Set(drills.map((d) => d.key)).size).toBe(drills.length);
  });

  it('explains how to play every drill, with a video', () => {
    for (const drill of drills) {
      expect(new Set(drill.steps).size, drill.key).toBe(drill.steps.length);
      expect(drill.howTo.steps.length, drill.key).toBeGreaterThan(0);
      expect(drill.howTo.videos.length, drill.key).toBeGreaterThan(0);
      for (const video of drill.howTo.videos) expect(video.youtubeId).toMatch(/^[\w-]{11}$/);
    }
  });

  it('ends every week with a test that can be passed', () => {
    for (const week of weeks) {
      const tests = week.sessions[2]!.drills.filter((drill) => drill.pass);
      expect(tests.length, `week ${week.number}`).toBeGreaterThan(0);
    }
    for (const drill of drills) {
      if (drill.pass?.type === 'score') {
        expect(drill.pass.min, drill.key).toBeLessThanOrEqual(drill.score.max);
      }
    }
  });

  it('only counts weekly totals from drills that exist', () => {
    const keys = new Set(drills.map((d) => d.key));
    for (const week of weeks) {
      for (const drill of week.sessions[2]!.drills) {
        if (drill.pass?.type !== 'weekTotal') continue;
        for (const { sessionId, drillId } of drill.pass.alsoCounts) {
          expect(keys).toContain(scoreKey(week.number, sessionId, drillId));
        }
      }
    }
  });

  it('keeps every ball on the table', () => {
    for (const drill of drills) {
      if (drill.diagram.kind !== 'table') continue;
      for (const shape of drill.diagram.shapes) {
        if (shape.type !== 'ball') continue;
        const [x, y] = shape.at;
        expect(x >= 0 && x <= TABLE.width && y >= 0 && y <= TABLE.height, drill.key).toBe(true);
      }
    }
  });

  it('does not count a drill with a head start as a real break', () => {
    const startAt50 = programme.getWeek(45)!;
    expect(startAt50.breakScoreKeys).toEqual(['w45.s3.break']);
  });
});
