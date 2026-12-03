import { z } from 'zod';
import { TOTAL_WEEKS } from './programme.ts';

/** The highest break the programme is written for. Better players get higher break targets. */
export const BASELINE_BREAK = 20;
/** Break targets never ask for more than a century: that is where the programme ends. */
const MAX_TARGET = 100;

/** A player's highest break, as they report it. 0 means they are not sure. */
export const highestBreakSchema = z.number().int().min(0).max(147);
export const highestBreakInputSchema = z.strictObject({ highestBreak: highestBreakSchema });
export type HighestBreakInput = z.infer<typeof highestBreakInputSchema>;

/**
 * How much a week's break targets are raised for the player. A player above the programme's
 * starting point of {@link BASELINE_BREAK} gets targets in proportion to their break in week 1. The
 * boost shrinks evenly to nothing by the final week, so everyone finishes on the century goal.
 */
export function breakFactor(highestBreak: number, week: number): number {
  const boost = Math.max(0, highestBreak / BASELINE_BREAK - 1);
  return 1 + (boost * (TOTAL_WEEKS - week)) / (TOTAL_WEEKS - 1);
}

/**
 * A break target raised for the player in `week` (see {@link breakFactor}). Only the break that
 * must be made is scaled, so a drill that starts counting at 50 keeps its head start. Targets are
 * rounded to 5, never above a century or what the layout allows (`ceiling`), and never lowered.
 */
export function scaleBreakMark(
  mark: number,
  highestBreak: number,
  {
    week = 1,
    startsAt = 0,
    ceiling = 147,
  }: { week?: number; startsAt?: number; ceiling?: number } = {},
): number {
  const factor = breakFactor(highestBreak, week);
  if (factor <= 1) return mark;
  const needed = mark - startsAt;
  const most = Math.min(MAX_TARGET, Math.floor(ceiling / 5) * 5);
  const scaled = Math.min(most, Math.round((needed * factor) / 5) * 5);
  return startsAt + Math.max(needed, scaled);
}

/** What a highest break means for the player's targets, for the line under the break input. */
export function breakTargetsLine(highestBreak: number): string {
  const first = scaleBreakMark(BASELINE_BREAK, highestBreak, { week: 2 });
  return `Your break targets start at ${first} and build towards a century.`;
}
