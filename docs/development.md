# Development

## Set up

Node.js with npm is the only requirement. Supported versions are listed under `engines` in
`package.json` (for example 22.22.2 or newer in the 22 line). With nvm: `nvm install 22`.

```sh
npm install
npm run dev
```

Open http://localhost:5173. The API runs on port 3000 and restarts when its files change.

## Commands

| Command          | Does                                             |
| ---------------- | ------------------------------------------------ |
| `npm run dev`    | API and web app together, with reload            |
| `npm test`       | All tests once (`npx vitest` to watch)           |
| `npm run check`  | Types, lint, formatting and tests                |
| `npm run format` | Formats every file                               |
| `npm run build`  | Builds the web app into `apps/web/dist`          |
| `npm start`      | Serves the API, plus the web app if it was built |

After a build, port 3000 serves that build even during development. Use port 5173 to see your
latest changes.

## Settings

| Variable        | Default                       |
| --------------- | ----------------------------- |
| `PORT`          | `3000`                        |
| `DATABASE_PATH` | `apps/api/data/snooker365.db` |
| `DATABASE_URL`  | unset                         |

When `DATABASE_URL` is set, progress is kept in that PostgreSQL database instead of SQLite.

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
