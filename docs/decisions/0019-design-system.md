# 0019. A broadcast look, styled with Tailwind

**Status:** accepted. Replaces the "plain CSS in one file" part of
[0010](0010-react-web-app.md).

## Context

The first version looked plain and had no motion. Play (matches, tournaments and live scoring) is
coming, so the look has to cover both halves of the app. One hand-written stylesheet had grown to
over 500 lines of classes that clashed as screens changed.

## Decision

- The look follows the mocks agreed in `design/mocks/`, which `design/README.md` explains: navy
  and trophy gold like a TV sports graphic, red for the one main action on each screen, and panels
  that sit like a lower-third.
- **Inter only**, self-hosted with `@fontsource-variable/inter`, so no request goes to a font
  service. Headlines use the `headline` utility: heavy weight, tight letter spacing. Numbers are
  tabular everywhere.
- **Tailwind v4**, through `@tailwindcss/vite`. `apps/web/src/styles.css` holds only the theme
  (colours, chart colours, font, animations), a small base layer and two utilities, `entrance`
  and `headline`. Everything else is classes in the components.
- Shared pieces live in `apps/web/src/components/ui/`: `Header`, `BackHeader`, `Button`, `Tag`,
  `LowerThird`, `PrimaryAction`, `Stat`, `List`, `Disclosure`, `Segmented` and `Sheet`.
- **No bottom navigation bar.** Practice (and Play, later) switch from a small header, and your
  initial opens Profile. Every other screen has a back button.
- **Motion:** each screen's panels wipe in once, with `entrance` and a `--i` order. After that,
  things move only in answer to the player. Under `prefers-reduced-motion` every animation and
  transition is cut to an instant.
- `Sheet` is a custom dialog rather than `<dialog>`: it moves focus in and back, closes on Escape
  and a tap outside, and works in jsdom for tests.
- The two chart colours were checked for colour blindness and contrast against the navy.

## Consequences

- Styles sit next to the markup they affect, so a change cannot leak into another screen.
- Long class lists are the price. Repeated patterns become a component in `components/ui/`, not a
  CSS class.
- A React Native app cannot reuse the classes; it reuses the colours and the rules in
  `design/README.md`.
