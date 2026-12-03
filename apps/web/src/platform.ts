import type { Platform } from '@snooker365/client';

/** The browser's side of the shared state: page visibility, the network, and closing the tab. */
export const browserPlatform: Platform = {
  isVisible: () => document.visibilityState !== 'hidden',
  onReconnect(listener) {
    window.addEventListener('online', listener);
    return () => window.removeEventListener('online', listener);
  },
  warnBeforeLeaving() {
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  },
};
