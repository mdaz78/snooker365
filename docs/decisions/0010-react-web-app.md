# 0010. React with Vite, and little else

**Status:** accepted. Styling is replaced by [0019](0019-design-system.md).

## Context

The web app comes first. A React Native app should be easy to add later.

## Decision

- React 19 built by Vite, with React Router. Each screen has its own address, so the back button
  works and sessions can be bookmarked.
- State is React state plus two small contexts: the API client and the player's progress. No state
  or data-fetching library; loading is a short hook.
- Rules, API access and the save queue come from `packages/shared`. Screens only display and
  collect input.
- Plain CSS in one file, designed for a phone. (Replaced by Tailwind, [0019](0019-design-system.md).)
- The API client is passed into `App`, so tests use a fake one.

## Consequences

- A React Native app reuses the shared package and the same state approach, and rewrites screens,
  styles, diagrams and storage of the player id.
- Web components are not shared with mobile. Sharing UI through a cross-platform library would
  add complexity before there is a second app.
- Revisit data fetching if there is more server data that changes while the app is open.
