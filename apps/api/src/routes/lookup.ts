/** Turns URL parameters into programme content, or a 404. */
import type { Week } from '@snooker365/shared';
import { HttpError } from '../errors.ts';
import type { Programme } from '../programme/index.ts';

export function findWeek(programme: Programme, number: string, highestBreak?: number): Week {
  const week = programme.getWeek(Number(number), highestBreak);
  if (!week) throw new HttpError(404, 'Week not found');
  return week;
}

export function findSession(programme: Programme, number: string, sessionId: string) {
  const week = findWeek(programme, number);
  const session = week.sessions.find((candidate) => candidate.id === sessionId);
  if (!session) throw new HttpError(404, 'Session not found');
  return { week, session };
}

export function findDrill(
  programme: Programme,
  number: string,
  sessionId: string,
  drillId: string,
) {
  const found = findSession(programme, number, sessionId);
  const drill = found.session.drills.find((candidate) => candidate.id === drillId);
  if (!drill) throw new HttpError(404, 'Drill not found');
  return { ...found, drill };
}
