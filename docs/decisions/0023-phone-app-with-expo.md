# 0023. A phone app with Expo, in the same monorepo

**Status:** accepted

## Context

Snooker 365 is used at the table, with one hand, so it should be a phone app. The web app stays:
friends join from invite links in a browser, and it is already live. The phone app has to share
the rules, scoring and API client with the web app rather than copy them.

## Decision

- **`apps/mobile`** is an Expo app (SDK 58, React Native 0.88) in the same npm workspace, with
  Expo Router for screens. Expo finds the other workspaces itself; there is no Metro monorepo
  setup.
- **Shared code lives in two packages.** `packages/shared` keeps the domain and API client, with no
  React. The new `packages/client` holds the React state both apps use: the API and auth contexts,
  `useLoad`, countdowns, `useGame` (live scoring and polling) and the progress provider with its
  save queue. Each app supplies a small `Platform`: page visibility and `online` events in the
  browser; `AppState` and `expo-network` on the phone.
- **React is pinned to 19.3.0** in both apps and through root `overrides`, the version SDK 58
  requires, so the workspace has one copy.
- **Styling is Tailwind v4 through Uniwind**, with the same `@theme` colour tokens as the web app
  (in `apps/mobile/src/global.css`; change both together). Uniwind has no native code, so the app
  runs in Expo Go. Inter is bundled with `@expo-google-fonts/inter`, one font per weight.
- **Sign-in** uses Better Auth's Expo plugin. The app opens Google in the system browser; the API's
  existing Google callback sends the session back to `snooker365://`, and the app keeps it in
  SecureStore and sends it as a cookie header. Expo Go's `exp://` links are trusted only in
  development and on preview deployments, because any Expo Go project could receive them.
- **Tests** for the phone app use `jest-expo` and React Native Testing Library, run by
  `npm run check` after Vitest.

## Consequences

- Expo Go can sign in only against a local API or a preview deployment. Production accepts the
  installed app's `snooker365://` links, which need a development build or a store build.
- Expo's typed routes are off: the generator looks for `expo-router` at the workspace root, and
  npm installs it inside `apps/mobile`.
- Installing the workspace now installs Expo too, including on Vercel, where it is not deployed.
- npm audit reports moderate advisories in Expo's build tools (`glob`, `minimatch`); they are not
  shipped in the app.
