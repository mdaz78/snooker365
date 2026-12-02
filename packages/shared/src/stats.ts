/** Numbers about a player's practice, for the profile screen. */
import { TOTAL_WEEKS, type Week, type WeekSummary } from './programme.ts';
import { scoreKey, type Progress } from './progress.ts';
import { bestBreak, isWeekComplete, testResult } from './rules.ts';

/** Break sizes worth counting, from a first double figure to a century. */
export const BREAK_MILESTONES = [10, 20, 30, 50, 100] as const;

export interface BestDrillScore {
  name: string;
  value: number;
  max: number;
}

export interface PracticeStats {
  bestBreak: number | null;
  /** The best break logged in each week that has one, in week order. */
  breaksByWeek: { week: number; best: number }[];
  /** How many logged breaks reached each milestone. */
  breakMilestones: { min: number; count: number }[];
  weeksDone: number;
  sessionsDone: number;
  /** From the minutes recorded when sessions were saved. */
  minutesPractised: number;
  testsTaken: number;
  testsPassed: number;
  /** The player's best scored drills, by share of the maximum. */
  bestDrills: BestDrillScore[];
}

/**
 * @param summaries every week, for the break scores
 * @param weeks full content for at least the weeks that have results, for tests and drills
 */
export function practiceStats(
  summaries: readonly WeekSummary[],
  weeks: readonly Week[],
  progress: Progress,
): PracticeStats {
  const breaksByWeek = summaries.flatMap((summary) => {
    const values = summary.breakScoreKeys
      .map((key) => progress.scores[key])
      .filter((value) => value !== undefined);
    return values.length > 0 ? [{ week: summary.number, best: Math.max(...values) }] : [];
  });
  const allBreaks = summaries
    .flatMap((summary) => summary.breakScoreKeys)
    .map((key) => progress.scores[key])
    .filter((value) => value !== undefined);

  const logs = Object.values(progress.sessions).filter((log) => log.completed);
  const results = weeks.map((week) => testResult(week, progress));

  return {
    bestBreak: bestBreak(summaries, progress),
    breaksByWeek,
    breakMilestones: BREAK_MILESTONES.map((min) => ({
      min,
      count: allBreaks.filter((value) => value >= min).length,
    })),
    weeksDone: Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1).filter((week) =>
      isWeekComplete(week, progress),
    ).length,
    sessionsDone: logs.length,
    minutesPractised: logs.reduce((sum, log) => sum + (log.minutes ?? 0), 0),
    testsTaken: results.filter((result) => result !== 'Not taken').length,
    testsPassed: results.filter((result) => result === 'Passed').length,
    bestDrills: bestDrills(weeks, progress),
  };
}

/** For each counted drill, the player's best score; then the three closest to full marks. */
function bestDrills(weeks: readonly Week[], progress: Progress): BestDrillScore[] {
  const best = new Map<string, BestDrillScore>();
  for (const week of weeks) {
    for (const session of week.sessions) {
      for (const drill of session.drills) {
        if (drill.score.type !== 'count') continue;
        const value = progress.scores[scoreKey(week.number, session.id, drill.id)];
        if (value === undefined) continue;
        const name = drill.name.replace(/^(Test( \d)?|Warm-up): /, '');
        const known = best.get(name);
        if (!known || value / drill.score.max > known.value / known.max) {
          best.set(name, { name, value, max: drill.score.max });
        }
      }
    }
  }
  return [...best.values()]
    .sort((a, b) => b.value / b.max - a.value / a.max || a.name.localeCompare(b.name))
    .slice(0, 3);
}
