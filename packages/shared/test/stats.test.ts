import { describe, expect, it } from 'vitest';
import { emptyProgress, practiceStats, type Progress, type WeekSummary } from '../src/index.ts';
import { drill, week } from './fixtures.ts';

const summary = (number: number, breakScoreKeys: string[] = []): WeekSummary => ({
  number,
  title: '',
  isTestWeek: false,
  breakScoreKeys,
});

const log = (minutes: number | null, completed = true) => ({
  completed,
  minutes,
  difficulty: null,
  notes: '',
});

describe('practiceStats', () => {
  it('is empty before anything is logged', () => {
    const stats = practiceStats([summary(1)], [], emptyProgress());
    expect(stats).toEqual({
      bestBreak: null,
      breaksByWeek: [],
      breakMilestones: [10, 20, 30, 50, 100].map((min) => ({ min, count: 0 })),
      weeksDone: 0,
      sessionsDone: 0,
      minutesPractised: 0,
      testsTaken: 0,
      testsPassed: 0,
      bestDrills: [],
    });
  });

  it('follows the best break week by week and counts milestones', () => {
    const summaries = [
      summary(1, ['w1.s1.b', 'w1.s3.b']),
      summary(2, ['w2.s3.b']),
      summary(3, ['w3.s3.b']),
    ];
    const progress: Progress = {
      scores: { 'w1.s1.b': 8, 'w1.s3.b': 14, 'w3.s3.b': 31 },
      sessions: {},
    };
    const stats = practiceStats(summaries, [], progress);

    expect(stats.bestBreak).toBe(31);
    expect(stats.breaksByWeek).toEqual([
      { week: 1, best: 14 },
      { week: 3, best: 31 },
    ]);
    expect(stats.breakMilestones.slice(0, 3)).toEqual([
      { min: 10, count: 2 },
      { min: 20, count: 1 },
      { min: 30, count: 1 },
    ]);
  });

  it('adds up finished sessions and their minutes', () => {
    const progress: Progress = {
      scores: {},
      sessions: {
        'w1.s1': log(50),
        'w1.s2': log(null),
        'w1.s3': log(55),
        'w2.s1': log(40, false),
      },
    };
    const stats = practiceStats([summary(1)], [], progress);

    expect(stats.sessionsDone).toBe(3);
    expect(stats.minutesPractised).toBe(105);
    expect(stats.weeksDone).toBe(1);
  });

  it('counts tests taken and passed', () => {
    const test = [drill('tA', { pass: { type: 'score', min: 6 } })];
    const weeks = [week(1, test), week(2, test), week(3, test)];
    const progress: Progress = { scores: { 'w1.s3.tA': 7, 'w2.s3.tA': 3 }, sessions: {} };
    const stats = practiceStats([], weeks, progress);

    expect(stats.testsTaken).toBe(2);
    expect(stats.testsPassed).toBe(1);
  });

  it('keeps the best score of each drill, closest to full marks first', () => {
    const weeks = [
      week(1, [drill('Test: Long pot', { pass: { type: 'score', min: 6 } })]),
      week(2, [
        drill('Long pot'),
        drill('Black spot', { score: { type: 'count', label: 'Pots', max: 20 } }),
      ]),
    ];
    // The fixture uses the id as the name, and as part of the score key.
    const progress: Progress = {
      scores: {
        'w1.s3.Test: Long pot': 6,
        'w2.s3.Long pot': 9,
        'w2.s3.Black spot': 10,
        'w2.s1.g0': 4,
      },
      sessions: {},
    };
    const stats = practiceStats([], weeks, progress);

    expect(stats.bestDrills).toEqual([
      { name: 'Long pot', value: 9, max: 10 },
      { name: 'Black spot', value: 10, max: 20 },
      { name: 'g0', value: 4, max: 10 },
    ]);
  });
});
