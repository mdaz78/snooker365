/** Loads the week and session named in the address, for the screens inside a session. */
import type { Session, Week } from '@snooker365/shared';
import { useCallback, type ReactNode } from 'react';
import { Navigate, useParams } from 'react-router';
import { LoadState } from '../components/LoadState.tsx';
import { weekPath } from '../paths.ts';
import { useApi } from '../state/api.tsx';
import { useLoad } from '../state/use-load.ts';

export interface SessionContext {
  week: Week;
  session: Session;
  /** Position of the session in the week, from 1. */
  sessionNumber: number;
}

export function SessionRoute({ children }: { children: (context: SessionContext) => ReactNode }) {
  const api = useApi();
  const params = useParams();
  const number = Number(params.week);
  const load = useCallback(() => api.getWeek(number), [api, number]);
  const { data: week, failed, retry } = useLoad(load);

  if (!week) return <LoadState failed={failed} onRetry={retry} />;

  const index = week.sessions.findIndex((session) => session.id === params.sessionId);
  const session = week.sessions[index];
  if (!session) return <Navigate to={weekPath(week.number)} replace />;

  return children({ week, session, sessionNumber: index + 1 });
}
