# 0008. Player progress is stored in SQLite

**Status:** accepted, amended by [0017](0017-vercel-and-postgres.md): PostgreSQL in production

## Context

The only data that changes is each player's scores and session notes. It is small and relational,
and the product runs as one server.

## Decision

- SQLite, through Node's built-in `node:sqlite`. No database server and no native packages to
  compile.
- Plain SQL in one file, behind the `ProgressStore` interface. No ORM.
- The file is `apps/api/data/snooker365.db`, or `DATABASE_PATH`.

## Consequences

- Nothing to install or configure. A backup is a copy of the database (use SQLite's backup
  command, or stop the server first).
- `node:sqlite` is still marked experimental on Node 22, so the start scripts silence that
  warning. If its API changes, only `sqlite-store.ts` is affected.
- One server only. Moving to several instances means a networked database, such as PostgreSQL,
  behind the same interface.
- The schema is created on start. The first schema change needs a migration step.
