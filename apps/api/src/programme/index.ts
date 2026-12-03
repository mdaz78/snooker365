/** The 52-week programme, built when the server starts. */
import { BASELINE_BREAK, type Week, type WeekSummary } from '@snooker365/shared';
import {
  asWritten,
  breakScale,
  buildTeachingWeek,
  buildTestWeek,
  publishWeek,
  type BreakScale,
} from './build-week.ts';
import { BREAK_BUILDING } from './content/break-building.ts';
import { CENTURY } from './content/century.ts';
import { CUE_BALL_CONTROL } from './content/cue-ball-control.ts';
import { FOUNDATIONS } from './content/foundations.ts';
import { scheduleLessons } from './content/match-skills/index.ts';
import { TEST_WEEKS } from './content/test-weeks.ts';
import { WEEK_1 } from './content/week-1.ts';

const teachingWeeks = [...FOUNDATIONS, ...CUE_BALL_CONTROL, ...BREAK_BUILDING, ...CENTURY];
const lessons = scheduleLessons();

interface Built {
  byNumber: Map<number, Week>;
  summaries: WeekSummary[];
}

function build(scaleFor: (week: number) => BreakScale): Built {
  const weeks: Week[] = [
    WEEK_1,
    ...teachingWeeks.map((week, i) => buildTeachingWeek(week, lessons[i]!, scaleFor(week.number))),
    ...TEST_WEEKS.map((week) => buildTestWeek(week, scaleFor(week.number))),
  ]
    .map(publishWeek)
    .sort((a, b) => a.number - b.number);
  return {
    byNumber: new Map(weeks.map((week) => [week.number, week])),
    summaries: weeks.map(({ sessions: _sessions, ...summary }) => summary),
  };
}

/**
 * Break targets follow the player's highest break (see `breakFactor`). Players at or below the
 * programme's starting point share the weeks as written; any other break is built the first time it
 * is asked for.
 */
const asWrittenWeeks = build(() => asWritten);
const forBreak = new Map<number, Built>();

function weeksFor(highestBreak: number | undefined): Built {
  if (highestBreak === undefined || highestBreak <= BASELINE_BREAK) return asWrittenWeeks;
  let built = forBreak.get(highestBreak);
  if (!built) {
    built = build((week) => breakScale(highestBreak, week));
    forBreak.set(highestBreak, built);
  }
  return built;
}

export const programme = {
  listWeeks: (highestBreak?: number): WeekSummary[] => weeksFor(highestBreak).summaries,
  getWeek: (number: number, highestBreak?: number): Week | undefined =>
    weeksFor(highestBreak).byNumber.get(number),
};

export type Programme = typeof programme;
