/** Plain-text summaries of a player's results. */
import type { Drill, Week, WeekSummary } from './programme.ts';
import { scoreKey, sessionKey, type Progress } from './progress.ts';
import { bestBreak, testDrills, testResult } from './rules.ts';

export function formatScore(drill: Drill, value: number | undefined): string {
  if (value === undefined) return 'not logged';
  if (drill.score.type === 'yesNo') return value ? 'Yes' : 'Not yet';
  if (drill.score.type === 'count') return `${value} of ${drill.score.max}`;
  return String(value);
}

/** What each test drill needs to pass, for example "Up and down the table: 4 of 10". */
export function passMarks(week: Week): string[] {
  return testDrills(week).map((drill) => {
    const name = drill.name.replace(/^Test( \d)?: /, '');
    if (drill.pass.type === 'weekTotal') return `${name}: ${drill.pass.min} in the week`;
    if (drill.score.type === 'yesNo') return `${name}: yes`;
    if (drill.score.type === 'break') return `${name}: ${drill.pass.min}`;
    return `${name}: ${drill.pass.min} of ${drill.score.max}`;
  });
}

/** For example "Up and down the table: 4 of 10 · Film your stance: yes". */
export function describePassMarks(week: Week): string {
  return passMarks(week).join(' · ');
}

/** Numbers of the weeks in which the player has recorded anything. */
export function weeksWithResults(progress: Progress): number[] {
  const keys = [...Object.keys(progress.scores), ...Object.keys(progress.sessions)];
  const numbers = keys.map((key) => Number(/^w(\d+)\./.exec(key)?.[1])).filter(Number.isInteger);
  return [...new Set(numbers)].sort((a, b) => a - b);
}

/**
 * @param summaries every week, used to find the best break
 * @param weeks full content for at least the weeks that have results
 */
export function buildReport(
  summaries: readonly WeekSummary[],
  weeks: readonly Week[],
  progress: Progress,
): string {
  const lines = [
    'Snooker 365 results',
    `Best break: ${bestBreak(summaries, progress) ?? 'not logged'}`,
  ];
  for (const week of [...weeks].sort((a, b) => a.number - b.number)) {
    lines.push('', `WEEK ${week.number}: ${week.title} (test: ${testResult(week, progress)})`);
    week.sessions.forEach((session, index) => {
      const log = progress.sessions[sessionKey(week.number, session.id)];
      const logged = session.drills.flatMap((drill) => {
        const value = progress.scores[scoreKey(week.number, session.id, drill.id)];
        return value === undefined ? [] : [`- ${drill.name}: ${formatScore(drill, value)}`];
      });
      if (!log && logged.length === 0) return;
      lines.push(
        `Session ${index + 1}: ${session.title} (${log?.completed ? 'done' : 'not done'})`,
      );
      lines.push(...logged);
      lines.push(`Minutes: ${log?.minutes ?? '-'} | Difficulty: ${log?.difficulty ?? '-'}`);
      lines.push(`Notes: ${log?.notes || '-'}`);
    });
  }
  return lines.join('\n');
}
