# API

All paths start with `/api`. Bodies are JSON. Errors look like `{ "error": "message" }`.

## Programme

| Method and path    | Returns                                        |
| ------------------ | ---------------------------------------------- |
| `GET /health`      | `{ "status": "ok" }`                           |
| `GET /weeks`       | `WeekSummary[]`: all 52 weeks without sessions |
| `GET /weeks/:week` | `Week`: sessions, drills, diagrams and guides  |

## Sign-in

Better Auth answers everything under `/api/auth`. The web app uses its client rather than calling
these paths itself. The ones that matter:

| Method and path                | Does                                                                                                                          |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `POST /auth/sign-in/social`    | Body `{ "provider": "google" }`. Returns the Google sign-in URL                                                               |
| `GET /auth/callback/google`    | Where Google returns. Sets the session cookie                                                                                 |
| `POST /auth/sign-in/anonymous` | Starts a guest session, to try the app without an account. Signing in with Google later moves the guest's data to the account |
| `GET /auth/get-session`        | The signed-in user, or `null`                                                                                                 |
| `POST /auth/sign-out`          | Ends the session                                                                                                              |

## Progress

Every request needs a signed-in session: the cookie that sign-in sets. Without one the answer is
`401` ([0018](decisions/0018-google-sign-in.md)). Responses are not cached.

| Method and path                                             | Body         | Success |
| ----------------------------------------------------------- | ------------ | ------- |
| `GET /progress`                                             |              | `200`   |
| `PUT /progress/weeks/:week/sessions/:session/drills/:drill` | `ScoreInput` | `204`   |
| `PUT /progress/weeks/:week/sessions/:session`               | `SessionLog` | `204`   |
| `DELETE /progress/weeks/:week`                              |              | `204`   |

`ScoreInput`: `value` is a whole number from 0 to the drill's maximum, or `null` to clear it.

```json
{ "value": 7 }
```

`SessionLog`: all four fields are required.

```json
{ "completed": true, "minutes": 52, "difficulty": "Just right", "notes": "Paused too briefly." }
```

`difficulty` is `"Too easy"`, `"Just right"`, `"Too hard"` or `null`. `minutes` is 0 to 600 or
`null`. `notes` is at most 2000 characters.

| Status | Meaning                                |
| ------ | -------------------------------------- |
| `400`  | Invalid body                           |
| `401`  | Not signed in                          |
| `404`  | No such week, session, drill or path   |
| `413`  | Body too large                         |
| `500`  | Unexpected error, logged on the server |

The types are defined in `packages/shared/src`.

## Play

Every request needs a signed-in session, and is not cached. Each request also records the
player's current name and picture, so friends see them as the account shows them
([0020](decisions/0020-friends-by-invite-link.md)).

| Method and path                   | Returns or does                                                           |
| --------------------------------- | ------------------------------------------------------------------------- |
| `GET /play/me`                    | `Me`: you, with the code for your invite link                             |
| `GET /play/friends`               | `Player[]`, by name                                                       |
| `DELETE /play/friends/:id`        | Ends the friendship for both players. `204`                               |
| `GET /play/invites/:code`         | `Invite`: who sent it, and whether you are friends                        |
| `POST /play/invites/:code/accept` | Makes you friends both ways. `204`; `400` for your own; `403` for a guest |

### Guest players

People without the app, added by name by the person scoring. Only you see your guest players.
They can play but never score. See [0025](decisions/0025-guests.md).

| Method and path                  | Returns or does                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------- |
| `GET /play/guests`               | `GuestPlayer[]`, by name, each with the code for their claim link                      |
| `POST /play/guests`              | Body `{ name }`. `201` and the `GuestPlayer`                                           |
| `DELETE /play/guests/:id`        | `204`; `400` once they have games                                                      |
| `GET /play/claims/:code`         | `Claim`: the guest player, who added them, and whether that was you                    |
| `POST /play/claims/:code/accept` | Their games become yours; you and their owner become friends. `204`; `403` for a guest |

### Games

Shots are defined in `packages/shared/src/play/scoring.ts` and checked with `shotSchema`
([0021](decisions/0021-scoring-and-live-games.md)). Every change sends the `version` it was made
on; if the game has moved on, the answer is `409`.

| Method and path                | Body                    | Returns                                   |
| ------------------------------ | ----------------------- | ----------------------------------------- |
| `GET /play/games`              |                         | `GameLists`: `live` and `recent`          |
| `POST /play/games`             | `{ playerIds, bestOf }` | `201` and the `Game`                      |
| `GET /play/games/:id?since=:v` |                         | The `Game`, or `204` if still `v`         |
| `POST /play/games/:id/shots`   | `{ shot, version }`     | The `Game`; `400` for a shot not on       |
| `POST /play/games/:id/undo`    | `{ version }`           | The `Game`                                |
| `PUT /play/games/:id/scorer`   | `{ scorerId, version }` | The `Game`; only to a player with the app |

Only the scorer may change a game (`403` otherwise). Players and their friends may read it; anyone
else gets `404`.

### Match stats

`GET /play/stats` returns your `MatchStats` (`packages/shared/src/play/stats.ts`), worked out from
your latest 500 games: played, won, frames, the highest break and break milestones, the last five
results, head to head and finished games newest first.

### Tournaments and tallies

See [0022](decisions/0022-tournaments-and-tallies.md). Fixtures, tables and the bracket are not sent;
`viewCompetition` works them out from the competition and its games.

| Method and path                             | Body                            | Returns                                      |
| ------------------------------------------- | ------------------------------- | -------------------------------------------- |
| `GET /play/competitions`                    |                                 | `CompetitionSummary[]`, newest first         |
| `POST /play/competitions`                   | `{ format, playerIds, bestOf }` | `201` and `{ competition, games }`           |
| `GET /play/competitions/:id`                |                                 | `{ competition, games }`                     |
| `POST /play/competitions/:id/fixtures/:key` |                                 | `201` and the new `Game`; `400` if not ready |
| `POST /play/competitions/:id/frames`        | `{ playerIds }`                 | `201` and the new `Game`; tallies only       |

Players must be the organiser's friends. Players and the organiser start games; their friends may
follow. Anyone else gets `404`.
