import { useSyncExternalStore } from 'react';
import { vi } from 'vitest';
import type { AuthClient, Session } from '../src/state/auth.tsx';

/** A stand-in for Better Auth. Signing out really ends the session, so screens update. */
export function createFakeAuth({ signedIn = true } = {}) {
  let session: Session | null = signedIn ? { user: { id: 'alice', name: 'Alice Archer' } } : null;
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  };

  return {
    useSession: () => ({
      data: useSyncExternalStore(subscribe, () => session),
      isPending: false,
      error: null,
      refetch: () => {},
    }),
    signInWithGoogle: vi.fn(async () => {}),
    signOut: vi.fn(async () => {
      session = null;
      for (const listener of listeners) listener();
    }),
  } satisfies AuthClient;
}
