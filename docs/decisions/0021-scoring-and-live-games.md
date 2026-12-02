# 0021. A game is its list of shots, watched by polling

**Status:** accepted

## Context

Friends score games ball by ball on one phone and watch on others. A score must be fixable by
hand, undo must be safe, and two phones must never silently overwrite each other. The app runs
on Vercel functions, which cannot hold connections open for long.

## Decision

- **A game is its list of shots.** `packages/shared/src/play/scoring.ts` replays them to get
  everything else: scores, reds left, the ball on, breaks, points remaining, snookers needed,
  frames won and the winner. Undo drops the last shot. A wrong score is put right with a `fix`
  shot, and the length changes with a `bestOf` shot, so every change is in the record.
- **The server checks each shot** by replaying the game, and saves only if the shot names the
  game's current version. An out-of-date phone gets `409` and shows the latest score.
- **One scorer.** Whoever starts a game scores it, and can hand scoring to either player. The
  scorer need not be playing.
- **The scorer's taps show at once.** They are saved one after another; if one fails, the ones
  behind it are dropped and the screen shows the last saved score with a message.
- **Watching is polling.** An open scoreboard asks every two seconds, sending the version it has;
  the answer is `204` with no body when nothing changed. Polling stops while the tab is hidden.
  Players and their friends may watch.
- **The player chooses the format and length.** The New game sheet preselects neither. It says
  who breaks and roughly how long it will take, at 25 minutes a frame.
- Unfinished games drop out of the live list 12 hours after their last shot.

## Consequences

- Watchers can be up to two seconds behind. Server-sent events would be quicker but need a
  long-lived connection; revisit if that matters.
- A free ball, and a player being put back in after a foul, are not separate shots yet. The
  scorer enters them as pots or fixes the score.
