import type { AuthClient, Session } from '@snooker365/client';
import { createFakeServer } from '@snooker365/fakes';
import { useSyncExternalStore } from 'react';

/**
 * A stand-in for Better Auth. Signing in and out really changes the session, so screens update.
 * `guest` starts as someone trying the app without an account.
 */
export function createFakeAuth({ signedIn = true, guest = false } = {}) {
  const alice: Session = { user: { id: 'alice', name: 'Alice Archer' } };
  const anon: Session = { user: { id: 'anon', name: 'Guest', isAnonymous: true } };
  let session: Session | null = guest ? anon : signedIn ? alice : null;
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
    signInAsGuest: jest.fn(async () => {
      session = anon;
      announce();
    }),
    signOut: jest.fn(async () => {
      session = null;
      announce();
    }),
  } satisfies AuthClient;
}

type Server = ReturnType<typeof createFakeServer>;
type Mocked<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => infer R ? jest.Mock<R, A> : T[K];
};

/** The shared in-memory API, with every call recorded. */
export function createFakeApi(...args: Parameters<typeof createFakeServer>): Mocked<Server> {
  const server = createFakeServer(...args);
  return Object.fromEntries(
    Object.entries(server).map(([name, method]) => [name, jest.fn(method as never)]),
  ) as unknown as Mocked<Server>;
}
