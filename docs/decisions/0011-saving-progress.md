# 0011. Show changes at once, save them in order

**Status:** accepted

## Context

Players log scores on a phone beside a table, often with a poor connection.

## Decision

- A change appears on screen immediately.
- Writes go through one queue (`createSaveQueue`), one at a time and in order, so a late request
  cannot overwrite a newer score.
- If the network fails, the write stays queued. It is sent again with the next change, when the
  browser reports it is online, or when the player presses "Save again". The player is warned
  before closing the page.
- If the server refuses a write, it is dropped and the player is told.

## Consequences

- This is not offline mode. Unsent changes are held in memory and lost if the page is closed
  anyway. Persisting the queue is the next step if players need it.
- Two devices editing the same score: the last write wins.
