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
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { ApiProvider, useApi } from './api.tsx';
import { usePlatform } from './platform.tsx';
import { useLoad } from './use-load.ts';

interface ProgressContextValue {
  progress: Progress;
  saveStatus: SaveStatus;
  retrySave: () => void;
  saveScore: (week: number, sessionId: SessionId, drillId: string, value: number | null) => void;
  saveSessionLog: (week: number, sessionId: SessionId, log: SessionLog) => void;
  resetWeek: (week: number) => void;
  /** Saves the player's highest break. Break targets in every week follow it. */
  saveHighestBreak: (highestBreak: number) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function useProgress(): ProgressContextValue {
  const value = useContext(ProgressContext);
  if (!value) throw new Error('useProgress needs a ProgressProvider');
  return value;
}

/** True until the player has told us their highest break, which onboarding asks for. */
export function useNeedsOnboarding(): boolean {
  return useProgress().progress.highestBreak === undefined;
}

/** Shown while progress loads, or when it could not be loaded. Each app draws its own. */
export type LoadingView = ComponentType<{ failed: boolean; onRetry: () => void }>;

export function ProgressProvider({
  loading: Loading,
  children,
}: {
  loading: LoadingView;
  children: ReactNode;
}) {
  const api = useApi();
  const load = useCallback(() => api.getProgress(), [api]);
  const { data, failed, retry } = useLoad(load);

  if (!data) return <Loading failed={failed} onRetry={retry} />;
  return <LoadedProgress initial={data}>{children}</LoadedProgress>;
}

function LoadedProgress({ initial, children }: { initial: Progress; children: ReactNode }) {
  const api = useApi();
  const platform = usePlatform();
  const [progress, setProgress] = useState(initial);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [queue] = useState(() => createSaveQueue(setSaveStatus));

  useEffect(() => platform.onReconnect(queue.retry), [platform, queue]);

  // Warn before the app is closed with changes that have not reached the server.
  useEffect(() => {
    if (saveStatus !== 'saving' && saveStatus !== 'offline') return;
    return platform.warnBeforeLeaving?.();
  }, [platform, saveStatus]);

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
    saveHighestBreak(highestBreak) {
      setProgress((current) => ({ ...current, highestBreak }));
      queue.push(() => api.saveHighestBreak(highestBreak));
    },
  };

  // Every screen below loads weeks with the player's break targets. A new break gives a new client,
  // so screens that load with it reload.
  const { highestBreak } = progress;
  const personalApi = useMemo(
    () => ({
      ...api,
      listWeeks: () => api.listWeeks(highestBreak),
      getWeek: (week: number) => api.getWeek(week, highestBreak),
    }),
    [api, highestBreak],
  );

  return (
    <ApiProvider api={personalApi}>
      <ProgressContext value={value}>{children}</ProgressContext>
    </ApiProvider>
  );
}
