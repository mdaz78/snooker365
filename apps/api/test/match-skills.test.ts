/** Checks that each match-skill diagram shows what its drill asks for. */
import { TABLE, type Diagram, type Point, type Shape, type Tone } from '@snooker365/shared';
import { describe, expect, it } from 'vitest';
import {
  ESCAPES,
  LADDERS,
  ROTATION,
  SAFETY,
  SNOOKERS,
} from '../src/programme/content/match-skills/index.ts';
import { BALL_DIAMETER } from '../src/programme/table.ts';
import type { Lesson } from '../src/programme/types.ts';

const lessons = Object.values(LADDERS).flat();

function shapes(diagram: Diagram): Shape[] {
  if (diagram.kind !== 'table') throw new Error('Expected a table diagram');
  return diagram.shapes;
}

const balls = (lesson: Lesson) =>
  shapes(lesson.drill.diagram).flatMap((shape) => (shape.type === 'ball' ? [shape] : []));

const paths = (lesson: Lesson, tone: Tone) =>
  shapes(lesson.drill.diagram).flatMap((shape) =>
    shape.type === 'line' && shape.tone === tone ? [shape.points] : [],
  );

function distanceToSegment([ax, ay]: Point, [bx, by]: Point, [px, py]: Point) {
  const [dx, dy] = [bx - ax, by - ay];
  const along = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1);
  const t = Math.max(0, Math.min(1, along));
  return Math.hypot(ax + t * dx - px, ay + t * dy - py);
}

const distanceToPath = (path: Point[], point: Point) =>
  Math.min(...path.slice(1).map((end, i) => distanceToSegment(path[i]!, end, point)));

const samePlace = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 2;

/** Neither the middle nor either edge of the target can be reached in a straight line. */
function isHidden(viewer: Point, target: Point, blocker: Point) {
  const length = Math.hypot(target[0] - viewer[0], target[1] - viewer[1]);
  const across: Point = [
    (-(target[1] - viewer[1]) / length) * BALL_DIAMETER,
    ((target[0] - viewer[0]) / length) * BALL_DIAMETER,
  ];
  return [-1, 0, 1].every((edge) => {
    const aim: Point = [target[0] + across[0] * edge, target[1] + across[1] * edge];
    return distanceToSegment(viewer, aim, blocker) < BALL_DIAMETER;
  });
}

describe('match skill lessons', () => {
  it('has one lesson for every teaching week', () => {
    expect(ROTATION.flat()).toHaveLength(47);
    for (const [skill, ladder] of Object.entries(LADDERS)) {
      expect(
        ROTATION.flat().filter((s) => s === skill),
        skill,
      ).toHaveLength(ladder.length);
    }
  });

  it('names every lesson differently', () => {
    expect(new Set(lessons.map((l) => l.drill.name)).size).toBe(lessons.length);
  });

  it('keeps every path, ball and target area on the table', () => {
    for (const { drill } of lessons) {
      const points = shapes(drill.diagram).flatMap((shape) => {
        if (shape.type === 'line') return shape.points;
        return shape.type === 'ball' || shape.type === 'zone' ? [shape.at] : [];
      });
      for (const [x, y] of points) {
        const onTable = x >= 0 && x <= TABLE.width && y >= 0 && y <= TABLE.height;
        expect(onTable, `${drill.name}: ${x}, ${y}`).toBe(true);
      }
    }
  });

  it('never plays the cue ball or the object ball off the mouth of a pocket', () => {
    const pockets: Point[] = [0, TABLE.height / 2, TABLE.height].flatMap((y): Point[] => [
      [0, y],
      [TABLE.width, y],
    ]);
    for (const lesson of [...SAFETY, ...SNOOKERS, ...ESCAPES, ...LADDERS.side]) {
      for (const path of [...paths(lesson, 'result'), ...paths(lesson, 'objectBall')]) {
        // The pot line of a side drill ends in its pocket on purpose.
        const isPotLine = pockets.some(
          ([x, y]) => Math.hypot(path.at(-1)![0] - x, path.at(-1)![1] - y) < 60,
        );
        if (isPotLine) continue;
        for (const pocket of pockets) {
          expect(distanceToPath(path, pocket), lesson.drill.name).toBeGreaterThan(150);
        }
      }
    }
  });

  it('blocks the direct line in every escape and leaves the route open', () => {
    for (const lesson of ESCAPES) {
      const cue = balls(lesson).find((b) => b.colour === 'white')!.at;
      const red = balls(lesson).find((b) => b.colour === 'red')!.at;
      const blockers = balls(lesson).filter((b) => b.colour !== 'white' && b.colour !== 'red');
      const [route] = paths(lesson, 'result');

      expect(
        blockers.some((b) => distanceToSegment(cue, red, b.at) < BALL_DIAMETER),
        lesson.drill.name,
      ).toBe(true);
      for (const blocker of blockers) {
        expect(distanceToPath(route!, blocker.at), lesson.drill.name).toBeGreaterThan(
          BALL_DIAMETER,
        );
      }
    }
  });

  it('finishes every snooker with the target out of sight', () => {
    // The first lesson is a roll-up: it practises pace and hides nothing.
    for (const lesson of SNOOKERS.slice(1)) {
      const finish = paths(lesson, 'result')[0]!.at(-1)!;
      const targetPath = paths(lesson, 'objectBall')[0]!;
      const target = targetPath.at(-1)!;
      const blockers = balls(lesson).filter(
        (b) => b.colour !== 'white' && !samePlace(b.at, targetPath[0]!),
      );
      expect(
        blockers.some((b) => isHidden(finish, target, b.at)),
        lesson.drill.name,
      ).toBe(true);
    }
  });

  it('plays safety and snooker shots without hitting another ball first', () => {
    for (const lesson of [...SAFETY, ...SNOOKERS]) {
      const cue = balls(lesson).find((b) => b.colour === 'white')!.at;
      const [approach] = paths(lesson, 'cueBall');
      const [after] = paths(lesson, 'result');
      if (!approach) continue; // pace practice has no contact

      /** The struck ball is where the cue ball's path turns. */
      const contact = approach.at(-1)!;
      const others = balls(lesson).filter(
        (b) =>
          !samePlace(b.at, cue) &&
          Math.hypot(b.at[0] - contact[0], b.at[1] - contact[1]) > BALL_DIAMETER + 2,
      );
      for (const other of others) {
        expect(
          distanceToPath([...approach, ...after!], other.at),
          lesson.drill.name,
        ).toBeGreaterThan(BALL_DIAMETER);
      }
    }
  });

  it('brings the cue ball back to baulk when the drill asks for it', () => {
    const toBaulk = SAFETY.filter((l) => l.drill.steps.some((s) => s.includes('behind the baulk')));
    for (const lesson of toBaulk) {
      if (lesson.drill.name === 'Send the red to baulk') continue;
      expect(paths(lesson, 'result')[0]!.at(-1)![1], lesson.drill.name).toBeGreaterThan(2832);
    }
  });
});
