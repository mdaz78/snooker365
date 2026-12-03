import { useSyncExternalStore } from 'react';

/** A mouse or trackpad on a wide screen: a computer, not a phone or tablet. */
export const DESKTOP_QUERY = '(hover: hover) and (pointer: fine) and (min-width: 768px)';

function query() {
  return typeof window.matchMedia === 'function' ? window.matchMedia(DESKTOP_QUERY) : null;
}

function subscribe(onChange: () => void) {
  const media = query();
  media?.addEventListener('change', onChange);
  return () => media?.removeEventListener('change', onChange);
}

/** Whether the app is open on a computer. Follows the window as it is resized. */
export function useDesktop() {
  return useSyncExternalStore(subscribe, () => query()?.matches ?? false);
}
