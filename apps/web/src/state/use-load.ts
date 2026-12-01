import { useEffect, useMemo, useState } from 'react';

/**
 * Runs an async loader and reloads when it changes, so wrap it in `useCallback`. Answers that
 * arrive for an earlier loader are ignored.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const request = useMemo(() => ({ load, attempt }), [load, attempt]);
  const [result, setResult] = useState<{ request: object; data?: T }>();

  useEffect(() => {
    let ignore = false;
    request.load().then(
      (data) => !ignore && setResult({ request, data }),
      () => !ignore && setResult({ request }),
    );
    return () => {
      ignore = true;
    };
  }, [request]);

  const current = result?.request === request ? result : undefined;
  return {
    data: current?.data,
    failed: current !== undefined && current.data === undefined,
    retry: () => setAttempt((value) => value + 1),
  };
}
