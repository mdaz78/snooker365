# 0018. Players sign in with Google, through Better Auth

**Status:** accepted. Replaces [0009](0009-anonymous-player-id.md). Trying the app without signing in came later; see [0025](0025-guests.md).

## Context

Each browser used to make up a player id and send it in a header. Anyone holding an id could read
and change that player's progress, and progress stayed in one browser. The app is now on the
public internet.

## Decision

- Google is the only way to sign in. No passwords to store, reset or leak.
- [Better Auth](https://better-auth.com) runs inside the API, under `/api/auth`. Users, accounts
  and sessions are tables in the same database as progress: PostgreSQL on Vercel, SQLite
  elsewhere. There is no auth vendor to pay or configure.
- The session is a cookie. The API shares the web app's origin, so the browser sends it without
  help, and the API client has no player id any more.
- `requirePlayer` takes the player from the session and answers `401` without one. Progress is
  kept under the account id; the store and the routes did not change.
- The programme stays public: it is the same for everyone.
- Better Auth creates its tables when the API starts, as the progress store does.
- Previews have a new address for every deployment, so instead of a fixed `BETTER_AUTH_URL` they
  list the hosts sign-in may return to, in `BETTER_AUTH_ALLOWED_HOSTS`. A request from any other
  host is refused, so a forged `Host` header cannot redirect a sign-in.
- If a save gets `401`, the save queue keeps the change and reports `signed-out` instead of
  dropping it.
- Anonymous progress was not carried over; the app had no players yet.

## Consequences

- Each environment needs a Google OAuth client ID and secret, and every address sign-in returns
  to must be registered with Google: `<origin>/api/auth/callback/google`. A per-commit preview URL
  cannot be registered in advance, so sign-in works only on a preview's branch alias that has been
  added.
- Signing in leaves the page, so changes still queued when a session ends are lost. Sessions last
  seven days and renew while in use, so this is rare.
- Better Auth's rate limiting counts per function instance on Vercel, not across instances.
- A native app will need a token instead of a cookie: Better Auth's bearer plugin.
