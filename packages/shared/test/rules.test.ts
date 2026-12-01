import { describe, expect, it } from 'vitest';
import {
  bestBreak,
  completedSessions,
  currentWeek,
  emptyProgress,
  phaseOfWeek,
  testResult,
  TOTAL_WEEKS,
  type Progress,
  type SessionLog,
} from '../src/index.ts';
import { drill, week } from './fixtures.ts';

const done: SessionLog = { completed: true, minutes: null, difficulty: null, notes: '' };
const withScores = (scores: Progress['scores']): Progress => ({ scores, sessions: {} });

describe('phaseOfWeek', () => {
  it('splits the year into four blocks of 13 weeks', () => {
    expect([1, 13, 14, 26, 27, 40, 52].map(phaseOfWeek)).toEqual([0, 0, 1, 1, 2, 3, 3]);
  });
});

describe('currentWeek', () => {
  const finish = (...weeks: number[]): Progress => ({
    scores: {},
    sessions: Object.fromEntries(
      weeks.flatMap((n) => ['s1', 's2', 's3'].map((s) => [`w${n}.${s}`, done])),
    ),
  });

  it('starts at week 1', () => {
    expect(currentWeek(emptyProgress())).toBe(1);
  });

  it('is the first week with a session left', () => {
    const progress = finish(1, 3);
    progress.sessions['w2.s1'] = done;
    expect(currentWeek(progress)).toBe(2);
    expect(completedSessions(2, progress)).toBe(1);
  });

  it('stays on the last week when everything is done', () => {
    const all = Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1);
    expect(currentWeek(finish(...all))).toBe(TOTAL_WEEKS);
  });
});

describe('bestBreak', () => {
  const summaries = [
    { number: 1, title: '', isTestWeek: false, breakScoreKeys: ['w1.s1.break'] },
    { number: 2, title: '', isTestWeek: false, breakScoreKeys: ['w2.s3.break'] },
  ];

  it('is the highest score among break drills only', () => {
    const progress = withScores({ 'w1.s1.break': 18, 'w2.s3.break': 23, 'w2.s3.tA': 90 });
    expect(bestBreak(summaries, progress)).toBe(23);
  });

  it('is empty until a break is logged', () => {
    expect(bestBreak(summaries, emptyProgress())).toBeNull();
  });
});

describe('testResult', () => {
  const two = week(5, [
    drill('warm'),
    drill('tA', { pass: { type: 'score', min: 6 } }),
    drill('tB', { pass: { type: 'score', min: 4 } }),
  ]);

  it('is not taken until every test drill has a score', () => {
    expect(testResult(two, withScores({ 'w5.s3.tA': 9 }))).toBe('Not taken');
  });

  it('passes when every test drill reaches its mark', () => {
    expect(testResult(two, withScores({ 'w5.s3.tA': 6, 'w5.s3.tB': 4 }))).toBe('Passed');
  });

  it('fails as soon as one drill is below its mark', () => {
    expect(testResult(two, withScores({ 'w5.s3.tB': 3 }))).toBe('Not yet');
  });

  it('adds up scores from earlier sessions for a weekly total', () => {
    const gate = week(13, [
      drill('t0', {
        pass: {
          type: 'weekTotal',
          min: 3,
          alsoCounts: [
            { sessionId: 's1', drillId: 'g0' },
            { sessionId: 's2', drillId: 'g0' },
          ],
        },
      }),
    ]);
    const earlier = { 'w13.s1.g0': 1, 'w13.s2.g0': 1 };
    expect(testResult(gate, withScores(earlier))).toBe('Not taken');
    expect(testResult(gate, withScores({ ...earlier, 'w13.s3.t0': 0 }))).toBe('Not yet');
    expect(testResult(gate, withScores({ ...earlier, 'w13.s3.t0': 1 }))).toBe('Passed');
  });
});
