# 0001. One repository, managed with npm workspaces

**Status:** accepted

## Context

The product has an API, a web app and, later, a React Native app. They share types and rules.

## Decision

Keep everything in one repository using npm workspaces:

- `apps/*` for things that run (`api`, `web`, later `mobile`)
- `packages/*` for code that apps import

No extra monorepo tool (Nx, Turborepo, pnpm). npm is already installed with Node.

## Consequences

- One install, one lockfile, one set of checks.
- A change to a shared type and its users lands in a single commit.
- Builds are not cached. Revisit if checks become slow.
