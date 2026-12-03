import type { CompetitionDetail } from '@snooker365/shared';
import { useCallback, useEffect, useState } from 'react';
import { useApi } from './api.tsx';
import { usePlatform } from './platform.tsx';

/** How often an open tournament or tally checks for results from other phones. */
export const COMPETITION_POLL_MS = 5000;

/** A tournament or tally kept up to date while it is on screen and the app is in front. */
export function useCompetition(id: string) {
  const api = useApi();
  const platform = usePlatform();
  const [detail, setDetail] = useState<CompetitionDetail>();
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    () =>
      api.getCompetition(id).then(
        (next) => {
          setDetail(next);
          setFailed(false);
        },
        () => setFailed(true),
      ),
    [api, id],
  );

  useEffect(() => {
    void load();
    const timer = setInterval(() => {
      if (platform.isVisible()) void load();
    }, COMPETITION_POLL_MS);
    return () => clearInterval(timer);
  }, [load, platform]);

  return { detail, failed: failed && !detail, retry: () => void load() };
}
