# 0017. Hosted on Vercel, with progress in PostgreSQL

**Status:** accepted. Amends [0008](0008-sqlite-for-progress.md) and
[0013](0013-single-process-in-production.md).

## Context

Vercel runs the API as functions. A function has no persistent disk, and several instances can run
at once, so a SQLite file there loses progress.

## Decision

- Vercel Services deploys both apps as one project (`vercel.json`): `apps/web` as static files, and
  `apps/api` as a function whose entry point is `src/vercel.ts`. `/api/*` goes to the API; every
  other path gets the web app's `index.html`. Services is in beta.
- When `DATABASE_URL` is set, progress is kept in PostgreSQL (`postgres-store.ts`, through `pg`).
  On Vercel it is a Neon database, created through the Vercel Marketplace, which sets the variable.
- Without `DATABASE_URL`, the SQLite store is used as before, so local development needs no
  database server.
- `ProgressStore` became asynchronous, because a networked database is.
- Tests run the progress API against both stores. The PostgreSQL store runs on PGlite, PostgreSQL
  compiled to WebAssembly.

## Consequences

- Two stores with the same tables must stay in step. A schema change needs a migration for each.
- The PostgreSQL store creates its tables on first use. The first schema change needs a migration
  step.
- Preview and production deployments share one database.
- `npm start` still works on any host with a persistent disk, as in 0013.
