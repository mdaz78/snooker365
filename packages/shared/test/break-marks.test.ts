import { describe, expect, it } from 'vitest';
import { breakFactor, breakTargetsLine, scaleBreakMark } from '../src/break-marks.ts';

describe('scaleBreakMark', () => {
  it('keeps the written mark for a player at or below the starting point', () => {
    expect(scaleBreakMark(30, 0)).toBe(30);
    expect(scaleBreakMark(30, 12)).toBe(30);
    expect(scaleBreakMark(30, 20, { week: 13 })).toBe(30);
  });

  it('raises the mark in proportion in week 1, rounded to 5', () => {
    expect(scaleBreakMark(20, 35)).toBe(35);
    expect(scaleBreakMark(30, 35)).toBe(55);
  });

  it('fades the boost to nothing by the final week', () => {
    expect(breakFactor(35, 1)).toBe(1.75);
    expect(breakFactor(35, 52)).toBe(1);
    expect(scaleBreakMark(20, 35, { week: 2 })).toBe(35);
    expect(scaleBreakMark(30, 35, { week: 13 })).toBe(45);
    expect(scaleBreakMark(65, 35, { week: 39 })).toBe(75);
    expect(scaleBreakMark(100, 35, { week: 52 })).toBe(100);
  });

  it('never asks for more than a century', () => {
    expect(scaleBreakMark(60, 147)).toBe(100);
  });

  it('never lowers a mark that is already above a century', () => {
    expect(scaleBreakMark(120, 147)).toBe(120);
  });

  it('stops at the most the layout can score', () => {
    // Five reds and the black: at most 47.
    expect(scaleBreakMark(24, 147, { ceiling: 47 })).toBe(45);
    expect(scaleBreakMark(14, 147, { ceiling: 27 })).toBe(25);
  });

  it('scales only the break that must be made after a head start', () => {
    expect(scaleBreakMark(74, 20, { startsAt: 50 })).toBe(74);
    expect(scaleBreakMark(74, 40, { startsAt: 50 })).toBe(100);
  });
});

describe('breakTargetsLine', () => {
  it('says where the targets start', () => {
    expect(breakTargetsLine(0)).toBe('Your break targets start at 20 and build towards a century.');
    expect(breakTargetsLine(35)).toBe(
      'Your break targets start at 35 and build towards a century.',
    );
  });
});
