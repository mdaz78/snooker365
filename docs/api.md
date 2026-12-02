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

| Method and path             | Does                                                            |
| --------------------------- | --------------------------------------------------------------- |
| `POST /auth/sign-in/social` | Body `{ "provider": "google" }`. Returns the Google sign-in URL |
| `GET /auth/callback/google` | Where Google returns. Sets the session cookie                   |
| `GET /auth/get-session`     | The signed-in user, or `null`                                   |
| `POST /auth/sign-out`       | Ends the session                                                |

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

| Method and path                   | Returns or does                                        |
| --------------------------------- | ------------------------------------------------------ |
| `GET /play/me`                    | `Me`: you, with the code for your invite link          |
| `GET /play/friends`               | `Player[]`, by name                                    |
| `DELETE /play/friends/:id`        | Ends the friendship for both players. `204`            |
| `GET /play/invites/:code`         | `Invite`: who sent it, and whether you are friends     |
| `POST /play/invites/:code/accept` | Makes you friends both ways. `204`; `400` for your own |
