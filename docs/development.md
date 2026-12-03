# Development

## Set up

Node.js with npm is the only requirement. Supported versions are listed under `engines` in
`package.json` (for example 22.22.2 or newer in the 22 line). With nvm: `nvm install 22`.

```sh
npm install
npm run dev
```

Open http://localhost:5173. The API runs on port 3000 and restarts when its files change.

Signing in needs a Google OAuth client; see [Google sign-in](#google-sign-in). The API reads its
settings from `apps/api/.env`, which git ignores.

## Commands

| Command              | Does                                             |
| -------------------- | ------------------------------------------------ |
| `npm run dev`        | API and web app together, with reload            |
| `npm run dev:mobile` | The phone app's server, for Expo Go              |
| `npm test`           | All tests once (`npx vitest` to watch)           |
| `npm run check`      | Types, lint, formatting and tests                |
| `npm run format`     | Formats every file                               |
| `npm run build`      | Builds the web app into `apps/web/dist`          |
| `npm start`          | Serves the API, plus the web app if it was built |

After a build, port 3000 serves that build even during development. Use port 5173 to see your
latest changes.

## Settings

| Variable                                   | Default                                       |
| ------------------------------------------ | --------------------------------------------- |
| `PORT`                                     | `3000`                                        |
| `DATABASE_PATH`                            | `apps/api/data/snooker365.db`                 |
| `DATABASE_URL`                             | unset                                         |
| `BETTER_AUTH_URL`                          | unset; `http://localhost:5173` in development |
| `BETTER_AUTH_ALLOWED_HOSTS`                | unset; previews only                          |
| `BETTER_AUTH_SECRET`                       | required in production                        |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | required to sign in                           |

When `DATABASE_URL` is set, progress and accounts are kept in that PostgreSQL database instead of
SQLite. `BETTER_AUTH_URL` is the address sign-in returns to. Previews set
`BETTER_AUTH_ALLOWED_HOSTS` instead, such as `snooker365-*-mdaz78s-projects.vercel.app`, because
each has its own address. Make a secret with `openssl rand -base64 32`.

## Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com/), set up the OAuth consent screen
   (External). While it is in testing, only the test users listed there can sign in.
2. Under Credentials, create an OAuth client ID of type Web application. Add an authorised redirect
   URI for every address sign-in returns to, ending in `/api/auth/callback/google`:
   `http://localhost:5173`, `https://snooker365.vercel.app`, and any preview branch alias.
3. Put the client ID and secret in `apps/api/.env` with the other settings:

   ```sh
   BETTER_AUTH_URL=http://localhost:5173
   BETTER_AUTH_SECRET=<openssl rand -base64 32>
   GOOGLE_CLIENT_ID=<client id>
   GOOGLE_CLIENT_SECRET=<client secret>
   ```

On Vercel the same variables are project environment variables, managed with `vercel env`.

To change the port in development, also update the proxy in `apps/web/vite.config.ts`.

## Trying it on a phone

On the same Wi-Fi network:

```sh
npm run build
npm start
```

Open `http://<your computer's address>:3000` on the phone. Anyone on that network can reach it, so
do this only on a network you trust. Over plain HTTP the "Copy results" button selects the text
instead of copying it.

## The phone app

The phone app in `apps/mobile` runs in **Expo Go** while it is being developed. Install Expo Go from
the App Store or Google Play, then:

```sh
npm run dev:mobile
```

Scan the QR code it prints with the iPhone camera (or from Expo Go on Android). The phone must be on
the same Wi-Fi as the computer; add `-- --tunnel` if it cannot be. Saving a file updates the phone
in a second or two; shake the phone for the developer menu.

**Signing in from Expo Go.** The app talks to production unless `EXPO_PUBLIC_API_URL` says
otherwise, and production accepts sign-in only from the installed app, not from Expo Go
([0023](decisions/0023-phone-app-with-expo.md)). While developing, point the app at a preview
deployment's branch address in `apps/mobile/.env.local`:

```sh
EXPO_PUBLIC_API_URL=https://snooker365-git-<branch>-<team>.vercel.app
```

That address must be one of the Google client's authorised redirect URIs
(`<address>/api/auth/callback/google`), as in [Google sign-in](#google-sign-in). Restart
`npm run dev:mobile` after changing it.

To follow main, use the `feat-mobile-foundations` branch address. A workflow
(`.github/workflows/expo-preview.yml`) copies main onto that branch after every push, so Vercel
rebuilds its preview and Expo Go sees the same content and API as production.

The phone app's tests run with Jest (`npm test -w @snooker365/mobile`) as part of `npm test`.

## Changing the look

The agreed look is in `design/mocks/`; open `design/mocks/index.html` in a browser. Its rules are
in `design/README.md` and [decision 0019](decisions/0019-design-system.md). Style with Tailwind
classes, and use the theme colours (`ink`, `panel`, `line`, `gold`, `red`, `ice`, `mist`) rather
than new ones. When a pattern repeats, make a component in `apps/web/src/components/ui/`. Check
a change on a phone-sized screen, and with reduced motion turned on.

## Changing the programme

| To change                | Edit, in `apps/api/src/programme/` |
| ------------------------ | ---------------------------------- |
| A week's drills or tips  | `content/<phase>.ts`               |
| Week 1                   | `content/week-1.ts`                |
| A gate test              | `content/test-weeks.ts`            |
| Warm-ups                 | `content/warm-ups.ts`              |
| A match-skill lesson     | `content/match-skills/<skill>.ts`  |
| Which skill a week has   | `content/match-skills/index.ts`    |
| A how-to guide or video  | `techniques.ts`                    |
| Session lengths or order | `build-week.ts`                    |

Positions are millimetres from the top left corner, with the black at the top. Run `npm test`
afterwards; it checks session length, pass marks and ball positions, and that escapes are blocked,
snookers hide their target and no path runs into a pocket. Look at the diagram in the browser too,
because tests cannot tell whether a shot makes sense.

Each skill's lessons are a ladder, taken in order as the weeks pass. A new lesson needs a matching
entry in `ROTATION`. Gate weeks pick their match-skill tests from these ladders by position, so
check `content/test-weeks.ts` after inserting or reordering a lesson.

Score keys contain drill ids, so changing an id loses the scores saved under it.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/), one logical change each, with
`npm run check` passing. Examples:

```
feat(web): add a rest timer between drills
fix(api): reject notes that are too long
docs: explain how to add a drill
```

Record any decision that would puzzle a newcomer as a new file in `docs/decisions/`.

## Deploying

The project is on Vercel as `snooker365`, with a Neon PostgreSQL database
([0017](decisions/0017-vercel-and-postgres.md)). The repository is connected, so a push to `main`
deploys to production and other branches get preview deployments. To deploy from your machine:

```sh
vercel deploy          # preview
vercel deploy --prod   # production
```

Elsewhere, build, then run `npm start` behind HTTPS, with `DATABASE_URL` or a persistent disk for
`DATABASE_PATH`. Read [known limitations](known-limitations.md) first: the app is not ready for
public use.

## Backing up

On Vercel, Neon keeps the backups; open them from the project's Storage tab.

For SQLite, stop the server and copy the database file, or use `sqlite3 <file> ".backup <copy>"` while it
runs.
