/** Accounts and sessions, through Better Auth. Players sign in with Google. */
import type { DatabaseSync } from 'node:sqlite';
import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { anonymous } from 'better-auth/plugins';
import type { Request, RequestHandler } from 'express';
import type pg from 'pg';

/**
 * The address sign-in returns to. Production and development have one, in `BETTER_AUTH_URL`.
 * Preview deployments each have their own, so they list the hosts to accept instead, such as
 * `snooker365-*.vercel.app` in `BETTER_AUTH_ALLOWED_HOSTS`, and the request picks one.
 */
function baseURL(env: NodeJS.ProcessEnv) {
  if (env.BETTER_AUTH_URL) return env.BETTER_AUTH_URL;
  const allowedHosts = env.BETTER_AUTH_ALLOWED_HOSTS?.split(',').map((host) => host.trim());
  if (allowedHosts) return { allowedHosts, protocol: 'https' as const };
  return undefined;
}

/** The phone app's own links, which sign-in from the app returns to. */
export const APP_SCHEME = 'snooker365';

/**
 * Where sign-in may return besides this site: the phone app, and Expo Go while the app is being
 * developed. Expo Go links (`exp://`) are trusted only outside production, because any Expo Go
 * project could receive them.
 */
export function appOrigins(env: NodeJS.ProcessEnv) {
  const developing = env.NODE_ENV !== 'production' || env.VERCEL_ENV === 'preview';
  return [`${APP_SCHEME}://`, ...(developing ? ['exp://', 'exp://**'] : [])];
}

/** The name a guest goes by until they sign in. */
export const GUEST_NAME = 'Guest';

/**
 * Moves everything a guest saved to the account they signed in with. It must be safe to run again,
 * because a failed sign-in leaves the guest in place to try again.
 */
export type MoveGuest = (guestId: string, account: SignedInUser) => Promise<void>;

/**
 * Trying the app without an account. A guest is a user with no sign-in method; when they sign in
 * with Google their progress and games move to that account, and the guest user is deleted. On the
 * phone the browser does not carry the guest's cookie, so Better Auth keeps the guest's id in the
 * sign-in's server-side state instead.
 */
export const guestSignIn = (moveGuest: MoveGuest) =>
  anonymous({
    generateName: () => GUEST_NAME,
    onLinkAccount: async ({ anonymousUser, newUser }) => {
      const { id, name, image } = newUser.user;
      await moveGuest(anonymousUser.user.id, { id, name, image: image ?? null, isGuest: false });
    },
  });

export function createAuth(
  database: pg.Pool | DatabaseSync,
  env = process.env,
  moveGuest: MoveGuest = async () => {},
) {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = env;
  return betterAuth({
    database,
    baseURL: baseURL(env),
    ...(env.BETTER_AUTH_SECRET && { secret: env.BETTER_AUTH_SECRET }),
    socialProviders: clientId && clientSecret ? { google: { clientId, clientSecret } } : {},
    trustedOrigins: appOrigins(env),
    plugins: [
      // Lets the phone app sign in through the system browser and keep its session.
      expo(),
      guestSignIn(moveGuest),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;

/** Creates or updates Better Auth's tables. Safe to run on every start. */
export async function migrateAuth(auth: Auth) {
  const { runMigrations } = await getMigrations(auth.options);
  await runMigrations();
}

export interface SignedInUser {
  id: string;
  name: string;
  image: string | null;
  /** Trying the app without an account. Their data moves to the account they sign in with. */
  isGuest: boolean;
}

/** What the app needs from authentication. Tests supply a stand-in. */
export interface AppAuth {
  /** Answers everything under `/api/auth`, such as the Google sign-in and its callback. */
  handler: RequestHandler;
  /** The signed-in user, or `null` without a valid session. */
  getUser(req: Pick<Request, 'headers' | 'header'>): Promise<SignedInUser | null>;
}

export function appAuth(auth: Auth): AppAuth {
  const handler = toNodeHandler(auth);
  return {
    // Errors, such as a request from a host that is not allowed, go to the app's error handler.
    handler: (req, res, next) => {
      handler(req, res).catch(next);
    },
    async getUser(req) {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session) return null;
      const { id, name, image, isAnonymous } = session.user;
      return { id, name, image: image ?? null, isGuest: isAnonymous === true };
    },
  };
}
