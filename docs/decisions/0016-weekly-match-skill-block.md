# 0016. A weekly block for the match-winning skills

**Status:** accepted

## Context

The first version was built around potting and break building. Safety had one week, side one week,
long potting two, and nothing taught how to lay or escape a snooker. A player needs these to win
frames. Sessions must stay under an hour, and saved scores must survive the change.

## Options

1. **A weekly block** in two of the three sessions, rotating the skills.
2. Dedicated weeks, replacing some potting and break-building weeks.
3. A fourth session each week.

## Decision

Option 1, chosen by the product owner.

- Sessions 1 and 2 of each teaching week end with a 15-minute block, drill id `m`. The same
  lesson is learned in the first and measured against a target in the second.
- The time comes from the warm-up (10 to 5 minutes) and from the two weekly drills (25 and 20
  to 20 and 15 minutes).
- There are 47 lessons, one per teaching week: long potting 11, side 8, safety 11, laying
  snookers 8, escapes 9. Each skill climbs its own ladder. Side starts in the second phase.
- Each gate week also tests two of the skills, with drill ids `gm0`, `gm1`, `tm0` and `tm1`.
- The weekly pass is still decided by the third session alone, so the block never holds a player
  back.

## Consequences

- Every skill returns every few weeks for the whole year.
- Less time goes on potting and break building, which may slow break progress.
- Existing drill ids are unchanged, so saved scores stay attached to their drills. A gate test
  taken before this change will show the two new tests as not taken.
- Ball positions are worked out from geometry in `table.ts`. Tests check what can be checked
  without a table; a coach still has to try each shot.
