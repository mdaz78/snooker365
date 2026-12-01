# 0004. A shared package for platform-independent code

**Status:** accepted

## Context

The web app and a future React Native app must agree with the API, and should not each
reimplement the rules.

## Decision

`packages/shared` holds the domain types, input validation schemas (zod), progress rules and the
API client. It must run anywhere: no DOM, no Node APIs, no React.

The TypeScript compiler enforces this: the package is checked with only the language's own
library. Anything platform-specific is passed in. For example, the API client receives `fetch`
from its caller.

## Consequences

- A mobile app reuses everything except screens and styling.
- Request validation is written once and used by the server; the same types reach the client.
- The client trusts the shape of API responses, because both sides are built from one commit.
  A mobile app that can lag behind the server would justify validating responses too.
