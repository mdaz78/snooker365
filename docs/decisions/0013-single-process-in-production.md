# 0013. One process in production

**Status:** accepted, amended by [0017](0017-vercel-and-postgres.md): on Vercel, the apps deploy as
two services

## Decision

`npm run build` builds the web app. The Express server serves that build and the API from the
same origin. In development, Vite serves the web app and forwards `/api` to the server.

## Consequences

- One thing to deploy, and no CORS configuration.
- The host needs Node 22.22 or newer, a persistent disk for the database, and HTTPS in front.
- If the web app moves to a CDN or another origin, the API will need CORS rules. A native mobile
  app does not.
