# 0003. Conventional commits and one check command

**Status:** accepted

## Decision

- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/):
  `type(scope): summary`. Types used: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`.
  Scopes are workspace names: `shared`, `api`, `web`.
- Each commit is one logical change, including its tests and decision record.
- `npm run check` runs type checking, ESLint, Prettier and tests. It must pass on every commit.
- ESLint uses the recommended rule sets, with the React Hooks rules for the web app. Prettier owns
  formatting.

## Consequences

Neither commit messages nor checks are enforced automatically. Add a CI workflow that runs
`npm run check` and `npm run build` when the repository gets a remote, and a commit message hook
if the team grows.
