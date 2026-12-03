import { useSyncExternalStore } from 'react';
import { vi } from 'vitest';
import type { AuthClient, Session } from '@snooker365/client';

/**
 * A stand-in for Better Auth. Signing in and out really changes the session, so screens update.
 * `guest` starts as someone trying the app without an account.
 */
export function createFakeAuth({ signedIn = true, guest = false } = {}) {
  const alice: Session = { user: { id: 'alice', name: 'Alice Archer' } };
  const anon: Session = { user: { id: 'anon', name: 'Guest', isAnonymous: true } };
  let session: Session | null = guest ? anon : signedIn ? alice : null;
  const announce = () => listeners.forEach((listener) => listener());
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
    signInAsGuest: vi.fn(async () => {
      session = anon;
      announce();
    }),
    signOut: vi.fn(async () => {
      session = null;
      announce();
    }),
  } satisfies AuthClient;
}
