/** What the shared state needs from the device it runs on: a browser, or a phone. */
import { createContext, useContext, type ReactNode } from 'react';

export interface Platform {
  /** Whether the app is on screen. Games are not checked for news while it is not. */
  isVisible(): boolean;
  /** Calls `listener` when the connection comes back. Returns a function that stops listening. */
  onReconnect(listener: () => void): () => void;
  /**
   * Asks for a warning if the app is closed before changes are saved, where the platform can.
   * Returns a function that stops warning.
   */
  warnBeforeLeaving?(): () => void;
}

const PlatformContext = createContext<Platform | null>(null);

export function PlatformProvider({
  platform,
  children,
}: {
  platform: Platform;
  children: ReactNode;
}) {
  return <PlatformContext value={platform}>{children}</PlatformContext>;
}

export function usePlatform(): Platform {
  const platform = useContext(PlatformContext);
  if (!platform) throw new Error('usePlatform needs a PlatformProvider');
  return platform;
}
