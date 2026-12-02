import { createAuthClient } from 'better-auth/react';
import type { AuthClient } from './state/auth.tsx';

// The API shares the web app's origin, so the client needs no address.
const client = createAuthClient();

export const authClient: AuthClient = {
  useSession: client.useSession,
  signInWithGoogle: () => client.signIn.social({ provider: 'google', callbackURL: '/' }),
  signOut: () => client.signOut(),
};
