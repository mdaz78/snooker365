# Documentation

- [Architecture](architecture.md): the pieces and how they fit
- [Development](development.md): set up, commands, changing content, deploying
- [API](api.md): endpoints
- [Known limitations](known-limitations.md): read before releasing

## Decision records

Each file states a decision, why it was made and what it costs. To change a decision, add a new
record and mark the old one as replaced.

| No.                                                                    | Decision                                             |
| ---------------------------------------------------------------------- | ---------------------------------------------------- |
| [0001](decisions/0001-monorepo-with-npm-workspaces.md)                 | One repository, managed with npm workspaces          |
| [0002](decisions/0002-typescript-without-a-server-build-step.md)       | TypeScript, with no build step for server code       |
| [0003](decisions/0003-conventional-commits-and-checks.md)              | Conventional commits and one check command           |
| [0004](decisions/0004-shared-package-for-platform-independent-code.md) | A shared, platform-independent package               |
| [0005](decisions/0005-programme-content-as-code.md)                    | The programme is code, served by the API             |
| [0006](decisions/0006-diagrams-as-data.md)                             | Diagrams are data                                    |
| [0007](decisions/0007-rest-api-with-express.md)                        | A small REST API in Express                          |
| [0008](decisions/0008-sqlite-for-progress.md)                          | SQLite for progress                                  |
| [0009](decisions/0009-anonymous-player-id.md)                          | Players are identified, not authenticated (replaced) |
| [0010](decisions/0010-react-web-app.md)                                | React with Vite, and little else                     |
| [0011](decisions/0011-saving-progress.md)                              | Show changes at once, save them in order             |
| [0012](decisions/0012-tutorial-videos.md)                              | Embedded YouTube tutorials                           |
| [0013](decisions/0013-single-process-in-production.md)                 | One process in production                            |
| [0014](decisions/0014-testing.md)                                      | Test behaviour at the boundaries                     |
| [0015](decisions/0015-client-judges-progress.md)                       | The server stores results; the client judges them    |
| [0016](decisions/0016-weekly-match-skill-block.md)                     | A weekly block for the match-winning skills          |
| [0017](decisions/0017-vercel-and-postgres.md)                          | Vercel, with progress in PostgreSQL                  |
| [0018](decisions/0018-google-sign-in.md)                               | Players sign in with Google, through Better Auth     |
| [0019](decisions/0019-design-system.md)                                | A broadcast look, styled with Tailwind               |
| [0020](decisions/0020-friends-by-invite-link.md)                       | Friends join by invite link; one SQL store for Play  |
| [0021](decisions/0021-scoring-and-live-games.md)                       | A game is its list of shots, watched by polling      |
| [0022](decisions/0022-tournaments-and-tallies.md)                      | Tournaments and tallies are worked out from the draw |
| [0023](decisions/0023-phone-app-with-expo.md)                          | A phone app with Expo, in the same monorepo          |
| [0024](decisions/0024-break-targets-follow-highest-break.md)           | Break targets follow the player's highest break      |
| [0025](decisions/0025-guests.md)                                       | Guests: trying the app, and players without the app  |
