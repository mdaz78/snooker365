import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';

/**
 * Reloads when the screen comes back into view, such as after backing out of a game. The first
 * showing is skipped, since the screen has only just loaded.
 */
export function useFocusRefresh(reload: () => void) {
  const shown = useRef(false);
  const latest = useRef(reload);
  useEffect(() => {
    latest.current = reload;
  }, [reload]);
  useFocusEffect(
    useCallback(() => {
      if (shown.current) latest.current();
      shown.current = true;
    }, []),
  );
}
