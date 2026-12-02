# 0022. Tournaments and tallies are worked out from the draw and the games

**Status:** accepted

## Context

Friends want to play more than one game in a session: a round robin, a knockout, groups then a
knockout, or just a running count of frames won tonight. The player should choose the format and
match length; the app should do the arithmetic.

## Decision

- **The player chooses; nothing is preselected.** Two players can play a frame, a match or an
  evening tally. Three to five can play a round robin, knockout or tally; six or more can also play
  groups then knockout. Before starting, the sheet says how many matches, rounds and byes there
  will be and roughly how long it takes on one table, at 25 minutes a frame.
- **A competition stores only its draw** (players in seed order, the groups, and which game was
  played for each fixture). `viewCompetition` in `packages/shared/src/play/competitions.ts` works out
  the fixtures, tables, bracket, who sits out, what is ready to start and the champion from that and
  the games' results. Every game is an ordinary game with a `competitionId`, scored and watched as in
  [0021](0021-scoring-and-live-games.md).
- **The draw is random** (a cryptographic shuffle on the server). Knockouts seed in the standard
  order so the top seeds meet last, and byes go to the top seeds. Groups are three or four players,
  dealt so seeds spread out; the top two go through, and no first-round knockout match pairs two
  players from one group.
- **Tables rank** by matches won, then frame difference, then frames won, then the head-to-head
  result, then the draw.
- **An evening tally** is single frames between any two of its players, as many as they like. It
  never finishes; the table is the point.
- Starting a fixture links the game to the competition only if nobody else changed it since it was
  read, so two phones cannot start the same match.
- The open table checks for results every five seconds while visible.

## Consequences

- Changing a competition's players after the draw is not possible; start a new one.
- Ties at the top of a round robin are broken by the rules above, never by a play-off.
