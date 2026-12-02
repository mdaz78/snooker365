import type { AuthClient, Session } from '@snooker365/client';
import { emptyProgress, type ApiClient } from '@snooker365/shared';
import { useSyncExternalStore } from 'react';

/** A stand-in for Better Auth. Signing in and out really changes the session, so screens update. */
export function createFakeAuth({ signedIn = true } = {}) {
  const alice: Session = { user: { id: 'alice', name: 'Alice Archer' } };
  let session: Session | null = signedIn ? alice : null;
  const listeners = new Set<() => void>();
  const announce = () => listeners.forEach((listener) => listener());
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
    signInWithGoogle: jest.fn(async () => {
      session = alice;
      announce();
    }),
    signOut: jest.fn(async () => {
      session = null;
      announce();
    }),
  } satisfies AuthClient;
}

/** Only what the signed-in shell asks for. Week 1 is under way. */
export function createFakeApi() {
  return { getProgress: jest.fn(async () => emptyProgress()) } as unknown as ApiClient & {
    getProgress: jest.Mock;
  };
}
