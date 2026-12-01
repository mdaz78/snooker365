/** The 52-week programme. It is built once, when the server starts. */
import type { Week, WeekSummary } from '@snooker365/shared';
import { buildTeachingWeek, buildTestWeek, publishWeek } from './build-week.ts';
import { BREAK_BUILDING } from './content/break-building.ts';
import { CENTURY } from './content/century.ts';
import { CUE_BALL_CONTROL } from './content/cue-ball-control.ts';
import { FOUNDATIONS } from './content/foundations.ts';
import { scheduleLessons } from './content/match-skills/index.ts';
import { TEST_WEEKS } from './content/test-weeks.ts';
import { WEEK_1 } from './content/week-1.ts';

const teachingWeeks = [...FOUNDATIONS, ...CUE_BALL_CONTROL, ...BREAK_BUILDING, ...CENTURY];
const lessons = scheduleLessons();

const weeks: Week[] = [
  WEEK_1,
  ...teachingWeeks.map((week, i) => buildTeachingWeek(week, lessons[i]!)),
  ...TEST_WEEKS.map(buildTestWeek),
]
  .map(publishWeek)
  .sort((a, b) => a.number - b.number);

const byNumber = new Map(weeks.map((week) => [week.number, week]));

const summaries: WeekSummary[] = weeks.map(({ sessions: _sessions, ...summary }) => summary);

export const programme = {
  listWeeks: (): WeekSummary[] => summaries,
  getWeek: (number: number): Week | undefined => byNumber.get(number),
};

export type Programme = typeof programme;
