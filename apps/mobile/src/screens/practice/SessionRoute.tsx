/** Loads the week and session named in the address, for the screens inside a session. */
import { useApi, useLoad } from '@snooker365/client';
import { weekPath, type Session, type Week } from '@snooker365/shared';
import { Redirect } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { Screen } from '../../components/ui/Screen.tsx';

export interface SessionContext {
  week: Week;
  session: Session;
  /** Position of the session in the week, from 1. */
  sessionNumber: number;
}

export function SessionRoute({
  week: number,
  sessionId,
  children,
}: {
  week: number;
  sessionId: string;
  children: (context: SessionContext) => ReactNode;
}) {
  const api = useApi();
  const load = useCallback(() => api.getWeek(number), [api, number]);
  const { data: week, failed, retry } = useLoad(load);

  if (!week) {
    return (
      <Screen>
        <LoadState failed={failed} onRetry={retry} />
      </Screen>
    );
  }
  const index = week.sessions.findIndex((session) => session.id === sessionId);
  const session = week.sessions[index];
  if (!session) return <Redirect href={weekPath(week.number)} />;
  return children({ week, session, sessionNumber: index + 1 });
}
