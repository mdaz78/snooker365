# 0007. A small REST API in Express

**Status:** accepted

## Decision

- Express 5, JSON over HTTP, all under `/api`.
- Routes are thin: parse input, look up content or call the store, send the result.
- `createApp` receives its dependencies, so tests run the real app without a network port or
  files on disk.
- One error handler turns known errors into `{ "error": "..." }`. Unexpected errors are logged and
  answered with a generic message.
- No services or repository layers, no dependency injection framework, no API versioning. Add
  them when there is code that needs them.

## Consequences

Before a mobile app ships, add versioning (`/api/v1`) or keep changes backwards compatible,
because installed apps cannot be updated on demand.
