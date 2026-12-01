# 0015. The server stores results; the client judges them

**Status:** accepted

## Context

"Did I pass this week?", "what is my best break?" and "what comes next?" can be answered by the
server or by the client.

## Decision

The API stores only what the player entered. Pass or fail, best break, the current week and the
report are computed by pure functions in `packages/shared`.

## Consequences

- Screens update the moment a score is typed.
- The rules are written once for web and mobile.
- Changing a pass mark changes how old results are judged, because results are not stored.
- If results ever unlock something of value (a certificate, a paid level), the server must run the
  same functions and be the authority.
