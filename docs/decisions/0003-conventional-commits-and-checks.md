# 0003. Conventional commits and one check command

**Status:** accepted

## Decision

- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/):
  `type(scope): summary`. Types used: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`.
  Scopes are workspace names: `shared`, `api`, `web`.
- Each commit is one logical change, including its tests and decision record.
- `npm run check` runs type checking, ESLint, Prettier and tests. It must pass on every commit.

Commit messages are not enforced by a hook. Add one if the team grows.
