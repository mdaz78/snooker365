# 0006. Diagrams are data, not images

**Status:** accepted

## Context

Every drill has a picture of where to put the balls. The web app can draw SVG; React Native
cannot render SVG markup strings directly.

## Decision

The API describes a diagram as a list of shapes (balls, lines, zones, labels) in table
millimetres. Each client draws the table and the shapes with its own components.

## Consequences

- A mobile app writes one renderer, for example with `react-native-svg`.
- Colours and line styles belong to the client; the data only says what each shape is about.
- The stance and camera pictures are not table layouts, so each client draws those itself.
