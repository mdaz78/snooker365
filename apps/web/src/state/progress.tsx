/** The player's progress: loaded once, updated on screen at once, saved in the background. */
import {
  createSaveQueue,
  scoreKey,
  sessionKey,
  withScore,
  withSessionLog,
  withoutWeek,
  type Progress,
  type SaveStatus,
  type SessionId,
  type SessionLog,
} from '@snooker365/shared';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { LoadState } from '../components/LoadState.tsx';
import { useApi } from './api.tsx';
import { useLoad } from './use-load.ts';

interface ProgressContextValue {
  progress: Progress;
  saveStatus: SaveStatus;
  retrySave: () => void;
  saveScore: (week: number, sessionId: SessionId, drillId: string, value: number | null) => void;
  saveSessionLog: (week: number, sessionId: SessionId, log: SessionLog) => void;
  resetWeek: (week: number) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function useProgress(): ProgressContextValue {
  const value = useContext(ProgressContext);
  if (!value) throw new Error('useProgress needs a ProgressProvider');
  return value;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const api = useApi();
  const load = useCallback(() => api.getProgress(), [api]);
  const { data, failed, retry } = useLoad(load);

  if (!data) return <LoadState failed={failed} onRetry={retry} />;
  return <LoadedProgress initial={data}>{children}</LoadedProgress>;
}

function LoadedProgress({ initial, children }: { initial: Progress; children: ReactNode }) {
  const api = useApi();
  const [progress, setProgress] = useState(initial);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [queue] = useState(() => createSaveQueue(setSaveStatus));

  useEffect(() => {
    window.addEventListener('online', queue.retry);
    return () => window.removeEventListener('online', queue.retry);
  }, [queue]);

  // Warn before the page is closed with changes that have not reached the server.
  useEffect(() => {
    if (saveStatus !== 'saving' && saveStatus !== 'offline') return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saveStatus]);

  const value: ProgressContextValue = {
    progress,
    saveStatus,
    retrySave: queue.retry,
    saveScore(week, sessionId, drillId, score) {
      const key = scoreKey(week, sessionId, drillId);
      setProgress((current) => withScore(current, key, score));
      queue.push(() => api.saveScore(week, sessionId, drillId, score));
    },
    saveSessionLog(week, sessionId, log) {
      setProgress((current) => withSessionLog(current, sessionKey(week, sessionId), log));
      queue.push(() => api.saveSessionLog(week, sessionId, log));
    },
    resetWeek(week) {
      setProgress((current) => withoutWeek(current, week));
      queue.push(() => api.resetWeek(week));
    },
  };

  return <ProgressContext value={value}>{children}</ProgressContext>;
}
