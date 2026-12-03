import { describe, expect, it } from 'vitest';
import { emptyProgress, withScore, withoutWeek } from '../src/index.ts';

describe('withScore', () => {
  it('sets and clears a score without changing the original', () => {
    const empty = emptyProgress();
    const scored = withScore(empty, 'w1.s1.a', 4);
    expect(scored.scores).toEqual({ 'w1.s1.a': 4 });
    expect(withScore(scored, 'w1.s1.a', null).scores).toEqual({});
    expect(empty.scores).toEqual({});
  });
});

describe('withoutWeek', () => {
  it('removes only that week, even when numbers share a prefix', () => {
    const progress = { scores: { 'w1.s1.a': 1, 'w10.s1.a': 2 }, sessions: {} };
    expect(withoutWeek(progress, 1).scores).toEqual({ 'w10.s1.a': 2 });
  });

  it('keeps the highest break', () => {
    expect(withoutWeek({ ...emptyProgress(), highestBreak: 35 }, 1).highestBreak).toBe(35);
  });
});
