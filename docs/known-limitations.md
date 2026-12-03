# Known limitations

## The coaching content

- Drills and pass marks have not been proven on a real table.
- Cue ball paths and target zones are geometric estimates. Safety, snooker and side diagrams are
  the roughest: each ball's distance is chosen by hand, and cushions, spin and cloth nap are
  simplified. Use them to set up the balls and understand the idea, then adjust to your table.
- Escape routes use the mirror method, which assumes the ball leaves a cushion at the angle it
  arrived. Real tables vary with pace and spin.
- Free balls, foul-and-a-miss and other rules of snookered positions are not taught.
- Match skills get 15 minutes in two sessions a week. That introduces them; frame play against
  opponents is still needed.
- Break targets are raised from the player's highest break with a guessed baseline of 20 and a
  boost that fades by week 52 ([0024](decisions/0024-break-targets-follow-highest-break.md)).
- Tutorial videos were chosen by title and description. A coach should watch each one.
- A century within 52 weeks at about three hours a week is very unlikely for most beginners. Do not
  promise it.

## Before public release

| Gap                               | What to do                                             |
| --------------------------------- | ------------------------------------------------------ |
| Rate limiting is per instance     | Share it through Redis; no security headers yet either |
| No database migrations            | Add before the first schema change                     |
| No continuous integration         | Run `npm run check` and `npm run build` on every push  |
| No browser test in the repository | Add one for a full session                             |
| No accessibility audit            | Test with a screen reader and keyboard                 |
| Video rights not confirmed        | Check YouTube's terms and ask the creators             |

## Behaviour to know about

- There is no offline mode. Unsent changes are lost if the page is closed.
- A timer pauses when you leave its drill, and timers reset when the page reloads. There is no
  sound when time is up.
- Session notes are saved when "Save session" is pressed, not while typing.
- Signing in leaves the page, so a change still queued when a session ends is lost. Sessions last
  seven days and renew while in use.
- Google sign-in works only on addresses registered with Google, so not on every preview
  deployment.
- A guest's work lives on one browser or phone until they sign in. Signing out, or clearing the
  browser's data, loses it. Abandoned guests are never deleted yet.
- A guest who signs in to an account that already has progress keeps the account's entries where
  both have one.
- Results from the earlier prototype are not imported.
