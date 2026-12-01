# Known limitations

## The coaching content

- Drills and pass marks have not been proven on a real table.
- Cue ball paths and target zones are geometric estimates.
- Tutorial videos were chosen by title and description. A coach should watch each one.
- A century within 52 weeks at about three hours a week is very unlikely for most beginners. Do not
  promise it.

## Before public release

| Gap                                  | What to do                                                     |
| ------------------------------------ | -------------------------------------------------------------- |
| No authentication                    | Add sign-in; see [0009](decisions/0009-anonymous-player-id.md) |
| No rate limiting or security headers | Add them with authentication                                   |
| No database migrations               | Add before the first schema change                             |
| No continuous integration            | Run `npm run check` and `npm run build` on every push          |
| No browser test in the repository    | Add one for a full session                                     |
| No accessibility audit               | Test with a screen reader and keyboard                         |
| Video rights not confirmed           | Check YouTube's terms and ask the creators                     |

## Behaviour to know about

- There is no offline mode. Unsent changes are lost if the page is closed.
- A timer pauses when you leave its drill, and timers reset when the page reloads. There is no
  sound when time is up.
- Session notes are saved when "Save session" is pressed, not while typing.
- Progress belongs to one browser. Results from the earlier prototype are not imported.
