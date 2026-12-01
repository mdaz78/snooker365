# 0005. The training programme is code, served by the API

**Status:** accepted; session layout extended by
[0016](0016-weekly-match-skill-block.md)

## Context

There are 52 weeks, 156 sessions and over 500 drill slots. Most are generated from a much
smaller set of weekly drills by a few rules. Only the author edits them.

## Decision

- Content lives in `apps/api/src/programme/` as typed TypeScript. There is no content database
  and no admin screen.
- Authors write two drills per teaching week, plus a ladder of match-skill lessons.
  `build-week.ts` turns them into three sessions.
- The API is the only source of content, so a content fix reaches every client without a release
  of the client.
- Tests hold the rules every week must keep (under an hour, reachable pass marks, balls on the
  table).

## Consequences

- Content changes are reviewed, versioned and type checked like any other change.
- A coach who does not write code cannot edit content. Move it to a database with an editor when
  that becomes a real need.
- Drill ids are part of stored progress. Renaming or reordering a drill id orphans saved scores.

## What the content is not

The drills and pass marks have not been proven on a real table, and cue ball paths after contact
are a teaching approximation rather than a physics simulation.
