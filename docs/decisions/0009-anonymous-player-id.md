# 0009. Players are identified, not authenticated

**Status:** accepted, and must be replaced before a public launch

## Context

The first goal is to test the programme. Accounts add sign-up, passwords or a third party, and
recovery.

## Decision

Each client creates a random UUID on first use, stores it on the device and sends it in the
`x-player-id` header. The server keeps progress per id.

## Consequences

- No sign-up screen.
- **This is not security.** Anyone who has an id can read and change that player's progress.
- Clearing browser data, or using another device, starts a new player.
- Before real users: add authentication, derive the player from a verified session or token in
  `requirePlayer`, and add rate limiting and HTTPS. The routes and the store do not change.
