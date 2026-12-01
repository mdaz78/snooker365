# 0002. TypeScript everywhere, with no build step for server code

**Status:** accepted

## Context

All code must be TypeScript. Compiling packages before running them adds configuration and
stale-output bugs.

## Decision

- Node 22.22 or newer runs `.ts` files directly by stripping types. The exact supported versions
  are in `package.json`; they are the ones every development tool also accepts.
- Shared packages export their TypeScript source. Vite (and later Metro) compile it.
- `tsc` is used only for type checking (`noEmit`).
- `erasableSyntaxOnly` forbids syntax that Node cannot strip (enums, parameter properties).
- Relative imports include the `.ts` or `.tsx` extension.

TypeScript is pinned to 6.0 because the linter does not yet support 7.

## Consequences

- The API starts straight from source, in development and production.
- The web app is the only thing that needs building.
- Type errors do not stop the server from starting, so `npm run check` must pass before merging.
