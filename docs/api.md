# API

All paths start with `/api`. Bodies are JSON. Errors look like `{ "error": "message" }`.

## Programme

| Method and path    | Returns                                        |
| ------------------ | ---------------------------------------------- |
| `GET /health`      | `{ "status": "ok" }`                           |
| `GET /weeks`       | `WeekSummary[]`: all 52 weeks without sessions |
| `GET /weeks/:week` | `Week`: sessions, drills, diagrams and guides  |

## Progress

Every request needs the header `x-player-id` with a UUID. It identifies the player and is **not
authentication** ([0009](decisions/0009-anonymous-player-id.md)). Responses are not cached.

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
| `400`  | Invalid body or player id              |
| `404`  | No such week, session, drill or path   |
| `413`  | Body too large                         |
| `500`  | Unexpected error, logged on the server |

The types are defined in `packages/shared/src`.
