# Promo video

`snooker365-promo.mp4`: 30 seconds, vertical 1080×1920 at 30fps, silent. Real screens of the app,
with made-up demo data, in the Broadcast style.

| File                      | What it is                                                         |
| ------------------------- | ------------------------------------------------------------------ |
| `promo.html`              | The video as a page. `render(t)` draws second `t`; open it to edit |
| `shots/`                  | Screenshots of the app at iPhone size, used by the page            |
| `seed.mjs`, `capture.mjs` | Make the demo data, then the screenshots                           |
| `render.mjs`              | Renders the page frame by frame and encodes the MP4 with ffmpeg    |

Needs `ffmpeg`. Playwright is this folder's own dependency, so the app never installs it. Once:

```sh
cd design/promo
npm install
npx playwright install chromium   # or set CHROMIUM_PATH to a Chromium you already have
```

## Changing words or timing

Edit `scenes` in `promo.html`, then, in `design/promo`:

```sh
npm run stills -- 5,13,22   # check a few seconds as PNGs in stills/
npm run render              # the whole video, about 30 seconds
```

## New screenshots

Run a separate instance of the app on a throwaway database, so your own data is untouched:

```sh
npm run build -w @snooker365/web
cd apps/api && PORT=3100 BETTER_AUTH_URL=http://localhost:3100 \
  DATABASE_PATH=../../design/promo/demo.db node --env-file-if-exists=.env src/server.ts
```

Then, in `design/promo`:

```sh
npm run seed      # Sam Reid: 7 weeks of practice, a live match, a knockout
npm run capture   # writes shots/
```

Delete `demo.db*` before seeding again, or Sam gets a second set of games.
