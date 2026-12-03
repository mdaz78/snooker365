# 0025. Guests: trying the app, and players without the app

**Status:** accepted. Changes [0018](0018-google-sign-in.md) and
[0020](0020-friends-by-invite-link.md): Google is no longer needed to start, and not every player
has an account.

## Context

Two kinds of people were shut out:

1. Someone who wants to try the app before signing in. Whatever they do while trying must be kept
   when they do sign in.
2. Someone who does not use the app at all, but whose games a friend wants to score.

## Decision

### Trying the app: a guest is a real, anonymous user

- Better Auth's `anonymous` plugin makes a user with no sign-in method, named "Guest", and gives
  them a normal session. Every route, store and screen works for them unchanged, so there is one
  code path, not a local-only copy of the app.
- When a guest signs in with Google, the plugin's `onLinkAccount` hook calls `moveGuestData`
  (`apps/api/src/storage.ts`). It moves their progress and everything in Play to the account, then
  Better Auth deletes the guest user. On the phone the system browser does not carry the guest's
  cookie, so Better Auth keeps the guest's id in the sign-in's server-side state instead.
- **If the account already has progress, the account wins.** Where both have an entry, such as a
  score for the same drill or the highest break, the account keeps its own; the guest's fill the
  gaps.
- **The move is safe to repeat.** Neither database adapter has a transaction across statements, so
  every step is "copy, ignoring conflicts, then delete". If it fails part way, sign-in fails, the
  guest stays, and signing in again finishes the move.
- Guests cannot make friends (`403`): friends find each other by name and watch each other's games.
  Everything else, including scoring games with guest players, works.
- The app's state starts again for a new user id, so after signing in the screens load the merged
  progress.
- Leaving guest mode loses everything, so it takes two taps.

### Players without the app: guest players

- A guest player is a name added by the person scoring (`POST /play/guests`). They are a row in
  `players`, like everyone else, plus a row in `guest_players` naming their owner. Only the owner
  sees and picks them.
- They can be in games and competitions, but can never score: they have no phone to score on.
- They can be removed only until they have played, so no game is left with an unknown player.
- **Claiming.** Each guest player has a claim link (`/claim/:code`). If they join, the owner sends
  it; accepting moves the guest player's games and competitions to the new account, using the same
  `movePlayer` as above, and makes the two friends. The link then stops working. It is refused to
  the owner, to a guest, and to someone who played against that guest player, since one game
  cannot have the same person on both sides.
- A claim code is not an invite code: the friend invite lookup skips guest players.

## Consequences

- Abandoned guests stay in the database: a user, a session, and whatever they saved. A scheduled
  clean-up of guests idle for, say, 30 days is a later job.
- A guest is tied to one browser or one phone. Clearing its data, or signing out, loses their work.
- A guest player's name is whatever the owner typed. Two owners may each have a "Dave"; they are
  different players.
- The `user` table gains Better Auth's `isAnonymous` column, which `migrateAuth` adds on start.
