# 0020. Friends join by invite link, and Play has one SQL store

**Status:** accepted. Guest players were added later; see [0025](0025-guests.md).

## Context

Play needs to know who you play with. Everyone must have an account: there are no guest players.
Progress has two hand-written stores, one per database, and Play will need many more tables.

## Decision

- **One invite link per player**, `/invite/<code>`, shown with a QR code to scan across a table.
  Opening it signs you in if needed, then one tap makes you friends both ways. The code is ten
  random characters without look-alike letters; it does not change.
- Sign-in returns to the page it started from, so an invite link survives the trip to Google.
- **A players table** keeps each player's name and picture, refreshed on every Play request, so
  Play never reads Better Auth's own tables.
- **One SQL store for Play.** `apps/api/src/sql.ts` runs the same query on PostgreSQL or SQLite:
  queries use `$1` placeholders, which the SQLite adapter rewrites to `?1`. The SQL sticks to what
  both understand: `TEXT`, `INTEGER`, `BIGINT` milliseconds for times, `ON CONFLICT` and
  `RETURNING`. Tests run every Play query on both, with PGlite standing in for PostgreSQL.

## Consequences

- A shared link can be passed on, so anyone holding it can become your friend. Friends can be
  removed, and a later decision can add a way to change the code.
- The progress stores could move to the shared SQL layer too; they are left alone for now.
