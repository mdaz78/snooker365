import { describe, expect, it } from 'vitest';
import { buildReport, describePassMarks, weeksWithResults, type Progress } from '../src/index.ts';
import { drill, week } from './fixtures.ts';

const sample = week(2, [
  drill('tA', { name: 'Test: Stop shot', pass: { type: 'score', min: 6 } }),
  drill('tB', {
    name: 'Film',
    score: { type: 'yesNo', label: 'Done?', max: 1 },
    pass: { type: 'score', min: 1 },
  }),
]);

const progress: Progress = {
  scores: { 'w2.s3.tA': 7 },
  sessions: {
    'w2.s3': { completed: true, minutes: 50, difficulty: 'Just right', notes: 'Good' },
  },
};

describe('describePassMarks', () => {
  it('lists each test drill without its "Test" prefix', () => {
    expect(describePassMarks(sample)).toBe('Stop shot: 6 of 10 · Film: yes');
  });
});

describe('weeksWithResults', () => {
  it('lists each week once, in order', () => {
    expect(weeksWithResults({ ...progress, scores: { 'w10.s1.a': 1, 'w2.s3.tA': 7 } })).toEqual([
      2, 10,
    ]);
  });
});

describe('buildReport', () => {
  it('includes only the sessions that have something recorded', () => {
    expect(buildReport([sample], [sample], progress)).toBe(
      [
        'Snooker 365 results',
        'Best break: not logged',
        '',
        'WEEK 2: Test week (test: Not taken)',
        'Session 3: Play and test (done)',
        '- Test: Stop shot: 7 of 10',
        'Minutes: 50 | Difficulty: Just right',
        'Notes: Good',
      ].join('\n'),
    );
  });
});
