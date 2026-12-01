/** How progress through the programme is judged. Pure functions, so every client agrees. */
import {
  SESSION_IDS,
  TOTAL_WEEKS,
  WEEKS_PER_PHASE,
  type Drill,
  type PassRule,
  type Week,
  type WeekSummary,
} from './programme.ts';
import { scoreKey, sessionKey, type Progress } from './progress.ts';

export type TestResult = 'Passed' | 'Not yet' | 'Not taken';
export type TestDrill = Drill & { pass: PassRule };

/** Zero-based index into `PHASES`. */
export const phaseOfWeek = (week: number): number => Math.floor((week - 1) / WEEKS_PER_PHASE);

export const completedSessions = (week: number, progress: Progress): number =>
  SESSION_IDS.filter((id) => progress.sessions[sessionKey(week, id)]?.completed).length;

export const isWeekComplete = (week: number, progress: Progress): boolean =>
  completedSessions(week, progress) === SESSION_IDS.length;

/** The first unfinished week, or the last week once everything is done. */
export function currentWeek(progress: Progress): number {
  for (let week = 1; week < TOTAL_WEEKS; week++) {
    if (!isWeekComplete(week, progress)) return week;
  }
  return TOTAL_WEEKS;
}

export function bestBreak(weeks: readonly WeekSummary[], progress: Progress): number | null {
  const breaks = weeks
    .flatMap((week) => week.breakScoreKeys)
    .map((key) => progress.scores[key])
    .filter((value) => value !== undefined);
  return breaks.length > 0 ? Math.max(...breaks) : null;
}

/** The drills in the third session that decide whether the week is passed. */
export const testDrills = (week: Week): TestDrill[] =>
  week.sessions
    .filter((session) => session.id === 's3')
    .flatMap((session) => session.drills)
    .filter((drill): drill is TestDrill => drill.pass !== undefined);

export function testResult(week: Week, progress: Progress): TestResult {
  let missing = false;
  for (const drill of testDrills(week)) {
    const own = progress.scores[scoreKey(week.number, 's3', drill.id)];
    if (own === undefined) {
      missing = true;
      continue;
    }
    let total = own;
    if (drill.pass.type === 'weekTotal') {
      for (const { sessionId, drillId } of drill.pass.alsoCounts) {
        total += progress.scores[scoreKey(week.number, sessionId, drillId)] ?? 0;
      }
    }
    if (total < drill.pass.min) return 'Not yet';
  }
  return missing ? 'Not taken' : 'Passed';
}
