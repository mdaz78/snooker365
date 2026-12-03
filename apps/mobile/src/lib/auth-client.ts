import { expoClient } from '@better-auth/expo/client';
import type { AuthClient } from '@snooker365/client';
import { anonymousClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from './config.ts';

/** Better Auth for the phone: sign-in opens the system browser, the session lives in the keychain. */
export const betterAuth = createAuthClient({
  baseURL: API_URL,
  plugins: [
    expoClient({ scheme: 'snooker365', storagePrefix: 'snooker365', storage: SecureStore }),
    anonymousClient(),
  ],
});

export const authClient: AuthClient = {
  useSession: betterAuth.useSession,
  // A relative address comes back into the app, at the home screen.
  signInWithGoogle: () => betterAuth.signIn.social({ provider: 'google', callbackURL: '/' }),
  signInAsGuest: () => betterAuth.signIn.anonymous(),
  signOut: () => betterAuth.signOut(),
};
