# 0014. Test behaviour at the boundaries

**Status:** accepted

## Decision

One runner (Vitest) for every workspace.

| Part   | What is tested                                 | How                                    |
| ------ | ---------------------------------------------- | -------------------------------------- |
| shared | Progress rules, report, save queue, API client | Plain unit tests                       |
| api    | Every route, storage, rules the content keeps  | Supertest on the real app, in memory   |
| web    | What a player does on each screen              | Testing Library with a fake API client |

No snapshot tests and no coverage target. Content has rule tests rather than copies of itself.

## Consequences

- The suite runs in seconds, so it runs before every commit.
- Nothing in the repository drives a real browser against the real server. Add a Playwright test
  of one full session when the app has users to protect.
- Video playback depends on YouTube and is not tested.
