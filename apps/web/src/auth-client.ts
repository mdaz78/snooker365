import { anonymousClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import type { AuthClient } from '@snooker365/client';

// The API shares the web app's origin, so the client needs no address.
const client = createAuthClient({ plugins: [anonymousClient()] });

export const authClient: AuthClient = {
  useSession: client.useSession,
  // Come back to the page sign-in started from, such as an invite link.
  signInWithGoogle: () =>
    client.signIn.social({
      provider: 'google',
      callbackURL: window.location.pathname + window.location.search,
    }),
  signInAsGuest: () => client.signIn.anonymous(),
  signOut: () => client.signOut(),
};
