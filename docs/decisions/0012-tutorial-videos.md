# 0012. Tutorials are embedded YouTube videos

**Status:** accepted

## Context

Players need to see how a shot is played. Producing videos is not part of this version.

## Decision

- Each technique lists YouTube video ids and titles. Videos are embedded, never copied.
- The player loads only when pressed, from `youtube-nocookie.com`, and sends a referrer (YouTube
  refuses embeds without one). A plain link to YouTube is always shown as a fallback.

## Consequences

- A creator can remove a video or disable embedding at any time. Check links periodically.
- The videos were chosen by title and description. A coach should watch each one before release.
- Before charging for the app, check YouTube's terms and ask the creators, or record your own.
- React Native will need a web view or a YouTube player component.
