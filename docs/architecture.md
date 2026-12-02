# Architecture

Snooker 365 is a 52-week training programme: three sessions a week, each under an hour, each made
of drills with a table diagram, instructions, a how-to guide, videos, a timer and a score.

## The pieces

```mermaid
flowchart LR
  web["apps/web<br/>React screens"] --> shared["packages/shared<br/>types, rules, API client"]
  mobile["apps/mobile<br/>(later)"] -.-> shared
  shared -- "JSON over HTTP" --> api["apps/api<br/>Express"]
  api --> programme["programme<br/>content as code"]
  api --> db[("SQLite or PostgreSQL<br/>accounts and progress")]
  api -- "sign-in" --> google(["Google"])
  api --> shared
```

| Workspace         | Owns                                                 | Must not contain         |
| ----------------- | ---------------------------------------------------- | ------------------------ |
| `packages/shared` | Domain types, validation, progress rules, API client | DOM, Node or React code  |
| `apps/api`        | Programme content, HTTP routes, storage              | Anything about screens   |
| `apps/web`        | Screens, drawings, styles, the sign-in screen        | Rules or URLs of the API |

Dependencies point one way: apps depend on `shared`; `shared` depends on neither app.

## Data

There are two kinds, and they never mix.

**Programme content** is read-only and the same for everyone.

```
Week (1 to 52)
└── Session (s1, s2, s3)
    └── Drill: diagram, set-up, steps, score type, pass rule, how-to guide
```

**Progress** belongs to one player, the signed-in account.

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

| Address                                         | Screen                    |
| ----------------------------------------------- | ------------------------- |
| `/`                                             | Goes to the current week  |
| `/weeks/:week`                                  | Week overview             |
| `/weeks/:week/sessions/:session/drills/:number` | One drill                 |
| `/weeks/:week/sessions/:session/finish`         | Session summary and notes |
| `/weeks/:week/results`                          | Report and week reset     |
| `/profile`                                      | Practice stats, sign out  |
| `/play`                                         | Play home                 |
| `/play/friends`                                 | Invite link and friends   |
| `/invite/:code`                                 | Accept a friend's invite  |
| `/play/games/:id`                               | Live scoreboard           |
| `/play/competitions/:id`                        | A tournament or tally     |

## Adding the React Native app

1. Create `apps/mobile`. Point Metro at the monorepo so it can compile `packages/shared`.
2. Call `createApiClient` with the server's full URL and a `fetch` that sends the session. A
   native app has no cookies, so add Better Auth's bearer plugin and send the token in a header.
3. Reuse the rules, report, progress updates and save queue as they are.
4. Rewrite screens with native components. Draw diagrams with `react-native-svg`; the shapes are
   already data. Play videos with a YouTube player component.
5. Sign in with Google through Better Auth's Expo support
   ([0018](decisions/0018-google-sign-in.md)), and settle how the API stays compatible with
   installed apps.

The two small React contexts and hooks in `apps/web/src/state` have no browser code and can move
to a shared React package once both apps need them.
