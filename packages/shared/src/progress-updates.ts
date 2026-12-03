/**
 * Applies a change to progress held on the device, so the screen can update before the server
 * answers. Each function returns a new object.
 */
import type { Progress, SessionLog } from './progress.ts';

export function withScore(progress: Progress, key: string, value: number | null): Progress {
  const scores = { ...progress.scores };
  if (value === null) delete scores[key];
  else scores[key] = value;
  return { ...progress, scores };
}

export const withSessionLog = (progress: Progress, key: string, log: SessionLog): Progress => ({
  ...progress,
  sessions: { ...progress.sessions, [key]: log },
});

export function withoutWeek(progress: Progress, week: number): Progress {
  const keep = <T>(record: Record<string, T>) =>
    Object.fromEntries(Object.entries(record).filter(([key]) => !key.startsWith(`w${week}.`)));
  return { ...progress, scores: keep(progress.scores), sessions: keep(progress.sessions) };
}
