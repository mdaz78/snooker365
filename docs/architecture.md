# Architecture

Snooker 365 is a 52-week training programme: three sessions a week, each under an hour, each made
of drills with a table diagram, instructions, a how-to guide, videos, a timer and a score.

## The pieces

```mermaid
flowchart LR
  web["apps/web<br/>React screens"] --> client["packages/client<br/>shared React state"]
  mobile["apps/mobile<br/>Expo screens"] --> client
  client --> shared["packages/shared<br/>types, rules, API client"]
  shared -- "JSON over HTTP" --> api["apps/api<br/>Express"]
  api --> programme["programme<br/>content as code"]
  api --> db[("SQLite or PostgreSQL<br/>accounts and progress")]
  api -- "sign-in" --> google(["Google"])
  api --> shared
```

| Workspace         | Owns                                                  | Must not contain         |
| ----------------- | ----------------------------------------------------- | ------------------------ |
| `packages/shared` | Domain types, validation, progress rules, API client  | DOM, Node or React code  |
| `packages/client` | React state for both apps: API, auth, progress, games | DOM or React Native code |
| `packages/fakes`  | An in-memory API for the apps' tests                  | Test-runner code         |
| `apps/api`        | Programme content, HTTP routes, storage               | Anything about screens   |
| `apps/web`        | Screens, drawings, styles, the sign-in screen         | Rules or URLs of the API |
| `apps/mobile`     | The same, with React Native and Expo                  | Rules or URLs of the API |

Dependencies point one way: apps depend on `client` and `shared`; neither package depends on an app.

## Data

There are two kinds, and they never mix.

**Programme content** is read-only and the same for everyone.

```
Week (1 to 52)
└── Session (s1, s2, s3)
    └── Drill: diagram, set-up, steps, score type, pass rule, how-to guide
```

**Progress** belongs to one player: the signed-in account, or a guest trying the app, whose
progress moves to their account when they sign in ([0025](decisions/0025-guests.md)).

- `scores`: one number per drill, keyed `w{week}.{session}.{drill}`
- `sessions`: whether a session is completed, minutes, difficulty and notes, keyed
  `w{week}.{session}`

## What happens when a score is entered

1. The screen calls `saveScore`.
2. The progress on screen changes at once, so test results and best break update.
3. The write joins the save queue.
4. The API finds the player from the session cookie, and checks that the drill exists and that the
   score is within its maximum.
5. The store saves it: PostgreSQL on Vercel, SQLite elsewhere.

If step 4 cannot be reached, the write stays queued and the player is told.

## Inside the API

```
src/
  server.ts          reads settings, opens the database, listens
  vercel.ts          the same app as a Vercel function, without listening
  app.ts             assembles Express from its dependencies
  routes/            parse input, call the programme or the store
  storage.ts         opens the database, for progress and for accounts
  auth.ts            Better Auth: Google sign-in and sessions
  progress/          storage interface, with SQLite and PostgreSQL implementations
  programme/
    content/         weekly drills and match-skill lessons, written by the coach
    drills.ts        short constructors used by the content
    diagrams.ts      content to shapes
    match-diagrams.ts  shapes for safety, snooker, escape and side shots
    table.ts         table geometry and cue ball paths
    techniques.ts    how-to guides and videos
    build-week.ts    two drills and a match-skill lesson become three sessions
```

## Inside the web app

```
src/
  main.tsx           creates the API client and starts React
  App.tsx            routes
  styles.css         Tailwind theme: colours, font, animations
  screens/           one file per page
  components/        drawings, timer, score input, how-to guide, break chart
  components/ui/     shared pieces: headers, buttons, lists, sheet
  state/             API and progress contexts, loading and timer hooks
```

| Address                                         | Screen                           |
| ----------------------------------------------- | -------------------------------- |
| `/`                                             | Goes to the current week         |
| `/weeks/:week`                                  | Week overview                    |
| `/weeks/:week/sessions/:session/drills/:number` | One drill                        |
| `/weeks/:week/sessions/:session/finish`         | Session summary and notes        |
| `/weeks/:week/results`                          | Report and week reset            |
| `/profile`                                      | Practice stats, sign out         |
| `/play`                                         | Play home                        |
| `/play/friends`                                 | Invite link and friends          |
| `/invite/:code`                                 | Accept a friend's invite         |
| `/claim/:code`                                  | Take over a guest player's games |
| `/play/games/:id`                               | Live scoreboard                  |
| `/play/competitions/:id`                        | A tournament or tally            |

## Inside the phone app

`apps/mobile` is an Expo app; see [0023](decisions/0023-phone-app-with-expo.md). Screens live in
`src/app` (Expo Router) at the same addresses as the web app, and each one hands over to a screen in
`src/screens`. Components live in `src/components`: `ui` is the Broadcast kit (Uniwind classes on
React Native views), `diagrams` the drawings in `react-native-svg`. The wiring is in `src/lib`: the
API address, Better Auth with SecureStore, the API client that sends the session cookie, the
bundled fonts and the phone's `Platform`. It uses the same state as the web app from
`packages/client`.
