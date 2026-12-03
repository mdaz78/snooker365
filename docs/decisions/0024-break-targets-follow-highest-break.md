# 0024. Break targets follow the player's highest break

**Status:** accepted

## Context

The programme is written for a player with a 15 to 20 break. A player who already makes 35 would
pass every early break test without trying. Onboarding asks for the player's highest break so the
targets can start where they are. The weeks themselves stay the same for everyone.

## Decision

- **Only break targets change.** Break drills' targets, the practice targets, each gate's goal and
  the threshold of counted breaks ("Breaks of 30 or more") are raised. Count targets, like 8 pots of
  10, stay as written.
- **The boost fades over the year.** In week 1 targets are raised in proportion to the player's
  break against a baseline of 20 (a 35 gives 1.75 times). The boost shrinks evenly to nothing by
  week 52, so everyone finishes on the century goal. Strict proportion was tried first: it put a
  35-break player on a century by week 39.
- **Targets stay possible.** They are rounded to 5, never above 100, never above what the drill's
  layout can score (worked out from the balls in its diagram), and never lowered. A drill with a head
  start ("Start at 50") scales only the break that must be made.
- **The API builds the weeks.** Targets are also written into step text and labels, so the week
  builders apply the rule and write the words from the raised numbers. `GET /api/weeks` and
  `/api/weeks/:n` take `?highestBreak=`; each break is built once and kept. A break of 20 or less,
  or none, gets the weeks as written.
- **The break is part of progress.** It is stored in `player_settings` and returned as
  `highestBreak` with progress. When it is missing, both apps show onboarding first. The shared
  client passes it on every weeks request, so screens do not need to know about it.

## Consequences

- Changing the break in Profile also changes the targets of weeks already played, so a test can move
  from passed to not yet passed.
- The baseline of 20 and the fade are a starting guess, not proven on a table.
