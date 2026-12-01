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
export const BALL_DIAMETER = 52.5;

/** The furthest a ball's centre can get towards each cushion. */
const CUSHION_LIMIT = 27;

const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
const subtract = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const scale = (a: Point, k: number): Point => [a[0] * k, a[1] * k];
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];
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

/** Which side of the cue ball the tip strikes. */
export type Side = 'left' | 'right';

/**
 * Bends a path as side would at its first cushion: the ball leaves towards the right of the
 * cushion's normal with right-hand side, and the other way with left. Later cushions are plain.
 * @param strength how far the rebound changes; 0 leaves the path alone
 */
export function bounceWithSide(path: Point[], side: Side, strength: number): Point[] {
  const [from, cushion, ...rest] = path;
  if (!from || !cushion || rest.length === 0) return path;

  const [inX, inY] = unit(subtract(cushion, from));
  const onSideCushion =
    cushion[0] <= CUSHION_LIMIT + 1 || cushion[0] >= TABLE.width - CUSHION_LIMIT - 1;
  /** Points away from the cushion, into the table. */
  const normal: Point = onSideCushion ? [-Math.sign(inX), 0] : [0, -Math.sign(inY)];
  const rebound: Point = onSideCushion ? [-inX, inY] : [inX, -inY];
  const push: Point = [normal[1], -normal[0]];
  const direction = add(rebound, scale(push, side === 'right' ? strength : -strength));

  const run = [cushion, ...rest].slice(1).reduce((total, point, i) => {
    const previous = i === 0 ? cushion : rest[i - 1]!;
    return total + length(subtract(point, previous));
  }, 0);
  return [from, ...bouncePath(cushion, direction, run)];
}

function distanceToCushion(position: number, direction: number, size: number): number {
  if (Math.abs(direction) < 1e-6) return Infinity;
  const edge = direction > 0 ? size - CUSHION_LIMIT : CUSHION_LIMIT;
  const distance = (edge - position) / direction;
  return distance >= 0 ? distance : Infinity;
}

/**
 * The cue ball's direction after contact. A teaching approximation, not a physics simulation.
 * @param aim direction of the cue ball before contact
 * @param objectDirection direction the object ball leaves in
 */
function directionAfterContact(aim: Point, objectDirection: Point, action: CueBallAction): Point {
  const tangent = subtract(aim, scale(objectDirection, dot(aim, objectDirection)));
  const rolling = scale(tangent, 5 / 7);
  const directions: Record<CueBallAction, Point> = {
    stun: tangent,
    natural: add(rolling, scale(aim, 2 / 7)),
    follow: add(rolling, scale(aim, 0.45)),
    screw: subtract(rolling, scale(aim, 0.35)),
  };
  return directions[action];
}

/** Where the balls go for a pot. */
export function shotGeometry(shot: Shot) {
  const object = shot.at ?? SPOTS[shot.ball ?? 'black'];
  const toPocket = unit(subtract(POCKETS[shot.pocket], object));
  /** The cue ball's position at contact. */
  const contact = subtract(object, scale(toPocket, BALL_DIAMETER));
  const aim = rotate(toPocket, shot.cut ?? 0);
  const cueBall = subtract(contact, scale(aim, shot.distance ?? 500));

  const direction = shot.after && directionAfterContact(aim, toPocket, shot.after);
  const path =
    direction && length(direction) > 0.03 && shot.run
      ? bouncePath(contact, direction, shot.run)
      : undefined;

  return { object, contact, cueBall, path, finish: path?.at(-1) ?? contact };
}

/** A shot played to move the balls, not to pot: safety and snooker play. */
export interface Contact {
  cue: Point;
  object: Point;
  /** How full the contact is: 1 is straight through the middle, near 0 is the finest touch. */
  thickness: number;
  /** Which side of the object ball the cue ball strikes, as the player looks at it. */
  side: Side;
  after: CueBallAction;
  /** How far each ball travels after contact. */
  cueRun: number;
  objectRun: number;
}

export function contactGeometry({
  cue,
  object,
  thickness,
  side,
  after,
  cueRun,
  objectRun,
}: Contact) {
  const toObject = subtract(object, cue);
  /** Distance between the line of aim and the centre of the object ball. */
  const offset = BALL_DIAMETER * (1 - thickness);
  const turn = (Math.asin(offset / length(toObject)) * 180) / Math.PI;
  // Screen coordinates point down, so a negative turn is to the player's left.
  const aim = rotate(unit(toObject), side === 'left' ? -turn : turn);
  const travel = dot(toObject, aim) - Math.sqrt(BALL_DIAMETER ** 2 - offset ** 2);
  const contact = add(cue, scale(aim, travel));
  const objectDirection = unit(subtract(object, contact));

  return {
    contact,
    cuePath: bouncePath(contact, directionAfterContact(aim, objectDirection, after), cueRun),
    objectPath: bouncePath(object, objectDirection, objectRun),
  };
}

export type Cushion = 'left' | 'right' | 'top' | 'bottom';

/** The line a ball's centre follows when it touches each cushion. */
const CUSHION_LINES: Record<Cushion, { axis: 0 | 1; at: number }> = {
  left: { axis: 0, at: CUSHION_LIMIT },
  right: { axis: 0, at: TABLE.width - CUSHION_LIMIT },
  top: { axis: 1, at: CUSHION_LIMIT },
  bottom: { axis: 1, at: TABLE.height - CUSHION_LIMIT },
};

function mirror(point: Point, cushion: Cushion): Point {
  const { axis, at } = CUSHION_LINES[cushion];
  return axis === 0 ? [2 * at - point[0], point[1]] : [point[0], 2 * at - point[1]];
}

/**
 * The route from `cue` to `target` by way of the cushions, in order, using the mirror method:
 * the ball leaves a cushion at the angle it arrived.
 */
export function cushionRoute(cue: Point, target: Point, cushions: Cushion[]): Point[] {
  // images[i] is the target as seen from the leg that ends on cushion i.
  const images = cushions.reduceRight<Point[]>(
    (later, cushion) => [mirror(later[0]!, cushion), ...later],
    [target],
  );
  const route: Point[] = [cue];
  cushions.forEach((cushion, i) => {
    const { axis, at } = CUSHION_LINES[cushion];
    const from = route.at(-1)!;
    const toImage = subtract(images[i]!, from);
    const fraction = (at - from[axis]) / toImage[axis];
    route.push(add(from, scale(toImage, fraction)));
  });
  return [...route, target];
}
