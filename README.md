# Snooker 365

A 52-week snooker training programme that takes a beginner with a 15 to 20 break towards a
century: three sessions a week, each under an hour. Alongside potting and break building, it teaches
long potting, side, safety, laying snookers and escaping them.

## Quick start

Requires Node.js 22.22.2 or later 22.x, 24.15 or later 24.x, or 26 and newer.

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

To run the production build on http://localhost:3000:

```sh
npm run build
npm start
```

## Layout

```
apps/
  api/        Express server: programme content and player progress
  web/        React app
  mobile/     Expo phone app
packages/
  shared/     Types, rules and API client
  client/     React state shared by the web and phone apps
  fakes/      An in-memory API for both apps' tests
docs/         Architecture, guides and decision records
```

## Documentation

Start with [docs/](docs/README.md). Before showing this to real users, read the
[known limitations](docs/known-limitations.md): the coaching content has not been proven on a
table.
