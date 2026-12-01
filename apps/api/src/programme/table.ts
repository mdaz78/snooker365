/** Geometry of a full-size table, in millimetres. */
import { TABLE, type Point } from '@snooker365/shared';

export const SPOTS = {
  black: [889, 324],
  pink: [889, 892],
  blue: [889, 1784],
  brown: [889, 2832],
  green: [597, 2832],
  yellow: [1181, 2832],
} as const satisfies Record<string, Point>;

export type SpotColour = keyof typeof SPOTS;

/** Where to aim for each pocket: top, middle and bottom; left and right. */
export const POCKETS = {
  TL: [40, 40],
  TR: [TABLE.width - 40, 40],
  ML: [25, 1784],
  MR: [TABLE.width - 25, 1784],
  BL: [40, TABLE.height - 40],
  BR: [TABLE.width - 40, TABLE.height - 40],
} as const satisfies Record<string, Point>;

export type Pocket = keyof typeof POCKETS;

/** What the cue ball does after contact. */
export type CueBallAction = 'stun' | 'natural' | 'follow' | 'screw';

export interface Shot {
  /** An object ball on its spot. Leave out for a red placed with `at`. */
  ball?: SpotColour;
  at?: Point;
  pocket: Pocket;
  /** Cut angle in degrees. Zero is a straight pot. */
  cut?: number;
  /** Cue ball distance from the contact position. */
  distance?: number;
  /** When set, the diagram shows where the cue ball should finish. */
  after?: CueBallAction;
  /** How far the cue ball travels after contact. */
  run?: number;
  /** Radius of the target area for the cue ball. */
  zone?: number;
}

/** Centre-to-centre distance of two touching balls. */
const BALL_DIAMETER = 52.5;

/** The furthest a ball's centre can get towards each cushion. */
const CUSHION_LIMIT = 27;

const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
const subtract = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const scale = (a: Point, k: number): Point => [a[0] * k, a[1] * k];
const length = (a: Point) => Math.hypot(a[0], a[1]);
const unit = (a: Point): Point => (length(a) < 1e-6 ? [0, 0] : scale(a, 1 / length(a)));

function rotate(a: Point, degrees: number): Point {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return [a[0] * cos - a[1] * sin, a[0] * sin + a[1] * cos];
}

export const roundPoint = ([x, y]: Point): Point => [Math.round(x), Math.round(y)];

/** The path of a ball travelling `run` millimetres, reflecting off cushions. */
export function bouncePath(from: Point, direction: Point, run: number): Point[] {
  let position = from;
  let [dx, dy] = unit(direction);
  let left = run;
  const points: Point[] = [position];

  for (let bounces = 0; bounces < 6 && left > 1; bounces++) {
    const toSide = distanceToCushion(position[0], dx, TABLE.width);
    const toEnd = distanceToCushion(position[1], dy, TABLE.height);
    const step = Math.min(left, toSide, toEnd);
    position = add(position, scale([dx, dy], step));
    points.push(position);
    left -= step;
    if (step === toSide) dx = -dx;
    else if (step === toEnd) dy = -dy;
    else break;
  }
  return points;
}

function distanceToCushion(position: number, direction: number, size: number): number {
  if (Math.abs(direction) < 1e-6) return Infinity;
  const edge = direction > 0 ? size - CUSHION_LIMIT : CUSHION_LIMIT;
  const distance = (edge - position) / direction;
  return distance >= 0 ? distance : Infinity;
}

/**
 * Where the balls go for a pot. The path after contact is a teaching approximation, not a
 * physics simulation.
 */
export function shotGeometry(shot: Shot) {
  const object = shot.at ?? SPOTS[shot.ball ?? 'black'];
  const toPocket = unit(subtract(POCKETS[shot.pocket], object));
  /** The cue ball's position at contact. */
  const contact = subtract(object, scale(toPocket, BALL_DIAMETER));
  const aim = rotate(toPocket, shot.cut ?? 0);
  const cueBall = subtract(contact, scale(aim, shot.distance ?? 500));

  const tangent = subtract(aim, scale(toPocket, aim[0] * toPocket[0] + aim[1] * toPocket[1]));
  const rolling = scale(tangent, 5 / 7);
  const directions: Record<CueBallAction, Point> = {
    stun: tangent,
    natural: add(rolling, scale(aim, 2 / 7)),
    follow: add(rolling, scale(aim, 0.45)),
    screw: subtract(rolling, scale(aim, 0.35)),
  };
  const direction = shot.after && directions[shot.after];
  const path =
    direction && length(direction) > 0.03 && shot.run
      ? bouncePath(contact, direction, shot.run)
      : undefined;

  return { object, contact, cueBall, path, finish: path?.at(-1) ?? contact };
}
