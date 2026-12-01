/** Diagrams for shots that are about where the balls finish: safety, snookers, escapes and side. */
import type { BallColour, Diagram, Point, Shape } from '@snooker365/shared';
import { ball, label, line, pocketRing, table, text, zone } from './diagrams.ts';
import {
  POCKETS,
  SPOTS,
  bounceWithSide,
  bouncePath,
  contactGeometry,
  cushionRoute,
  roundPoint,
  shotGeometry,
  type Contact,
  type Cushion,
  type Shot,
  type Side,
  type SpotColour,
} from './table.ts';

export type PlacedBall = [colour: BallColour, at: Point, radius?: number];

const dot = (at: Point): Shape => ({ type: 'dot', at: roundPoint(at), radius: 30, tone: 'result' });
const ghost = (at: Point): Shape => ({ type: 'ghost', at: roundPoint(at), radius: 62 });
const placed = ([colour, at, radius = 46]: PlacedBall) => ball(at, colour, radius);

/** All the colours on their spots, leaving out any that the drill moves or places itself. */
export const spotted = (...except: SpotColour[]): PlacedBall[] =>
  (Object.keys(SPOTS) as SpotColour[])
    .filter((colour) => !except.includes(colour))
    .map((colour) => [colour, SPOTS[colour]]);

export interface ContactLayout {
  /** The colour of the ball being played. */
  object?: BallColour;
  /** The other balls on the table. */
  others?: PlacedBall[];
  /** Leave out the object ball's path when it runs into other balls. */
  hideObjectPath?: boolean;
}

/** Where both balls go after the cue ball strikes the object ball. */
export function contactDiagram(shot: Contact, layout: ContactLayout = {}): Diagram {
  const { contact, cuePath, objectPath } = contactGeometry(shot);
  const finish = cuePath.at(-1)!;
  return table('Where the cue ball and the object ball should finish', [
    line([shot.cue, contact], 'cueBall'),
    line(cuePath, 'result'),
    ...(layout.hideObjectPath ? [] : [line(objectPath, 'objectBall'), ghost(objectPath.at(-1)!)]),
    zone(finish, 190),
    ...(layout.others ?? spotted()).map(placed),
    ball(shot.object, layout.object ?? 'red', 46),
    ball(shot.cue, 'white', 48),
    label(shot.cue, 'Cue ball'),
    label(finish, 'Finish', 'result', -140),
  ]);
}

/** A roll with no object ball: the cue ball has to stop where the target cannot be seen. */
export function hideDiagram(
  cue: Point,
  finish: Point,
  target: Point,
  blocker: PlacedBall,
): Diagram {
  return table('Roll the cue ball to where the red cannot be seen', [
    line([cue, finish], 'result'),
    line([finish, target], 'objectBall'),
    zone(finish, 120),
    placed(blocker),
    ball(target, 'red', 46),
    ball(cue, 'white', 48),
    label(cue, 'Cue ball'),
    label(finish, 'Finish', 'result', 215),
  ]);
}

/** A snooker escape off the cushions, using the mirror method to find where to aim. */
export function escapeDiagram(
  cue: Point,
  target: Point,
  cushions: Cushion[],
  blockers: PlacedBall[],
): Diagram {
  const route = cushionRoute(cue, target, cushions);
  return table('The route to the red off the cushions', [
    line(route, 'result'),
    ...route.slice(1, -1).map(dot),
    ...blockers.map(placed),
    ball(target, 'red', 46),
    ball(cue, 'white', 48),
    label(cue, 'Cue ball'),
    label(route[1]!, 'Aim here', 'result', -70),
  ]);
}

/** A swerve around a ball: a curve that starts away from the straight line and comes back. */
export function swerveDiagram(
  cue: Point,
  target: Point,
  bend: Point,
  blockers: PlacedBall[],
): Diagram {
  const curve = Array.from({ length: 21 }, (_, i): Point => {
    const t = i / 20;
    const at = (axis: 0 | 1) =>
      (1 - t) ** 2 * cue[axis] + 2 * (1 - t) * t * bend[axis] + t ** 2 * target[axis];
    return [at(0), at(1)];
  });
  return table('The cue ball curves around the colour to reach the red', [
    line(curve, 'result'),
    ...blockers.map(placed),
    ball(target, 'red', 46),
    ball(cue, 'white', 48),
    label(cue, 'Cue ball'),
  ]);
}

export interface SideRoute {
  cue: Point;
  /** The point on the cushion to play at. */
  aim: Point;
  /** How far the cue ball travels in total. */
  run: number;
  side: Side;
  strength?: number;
}

/** Compares the path with and without side from the same point on the cushion. */
export function sideDiagram({ cue, aim, run, side, strength = 0.35 }: SideRoute): Diagram {
  const plain = bouncePath(cue, [aim[0] - cue[0], aim[1] - cue[1]], run);
  const spun = bounceWithSide(plain, side, strength);
  const finish = spun.at(-1)!;
  const plainFinish = plain.at(-1)!;
  /** Each label sits on the far side of its finish from the other one. */
  const higher = finish[1] < plainFinish[1];
  return table('The cue ball path with side compared with no side', [
    line(plain, 'cueBall'),
    line(spun, 'result'),
    dot(plain[1]!),
    zone(finish, 190),
    ...spotted().map(placed),
    ball(cue, 'white', 48),
    label(cue, 'Cue ball'),
    label(plainFinish, 'No side', 'cueBall', higher ? 170 : -90),
    label(finish, 'With side', 'result', higher ? -240 : 270),
  ]);
}

/** A pot where side changes how the cue ball comes off the first cushion afterwards. */
export function positionalSideDiagram(shot: Shot, side: Side): Diagram {
  const { object, contact, cueBall, path } = shotGeometry(shot);
  if (!path) throw new Error('A positional side pot needs a cue ball path');
  const spun = bounceWithSide(path, side, 0.35);
  const finish = spun.at(-1)!;
  const colour = shot.ball ?? 'red';
  return table(`Pot the ${colour} and use side to move the cue ball's finish`, [
    pocketRing(POCKETS[shot.pocket]),
    line([object, POCKETS[shot.pocket]], 'objectBall'),
    line([cueBall, contact], 'cueBall'),
    line(path, 'cueBall'),
    line(spun, 'result'),
    zone(finish, 200),
    ball(object, colour, 50),
    ball(cueBall, 'white', 50),
    label(cueBall, 'Cue ball'),
    label(path.at(-1)!, 'No side', 'cueBall', 130),
    label(finish, 'With side', 'result', 290),
  ]);
}

/** Up the middle of the table and back: side makes the ball come off the end cushion sideways. */
export function sideUpAndDownDiagram(): Diagram {
  const up: Point[] = [SPOTS.brown, [889, 27]];
  const returns = (side: Side) =>
    bounceWithSide([...up, [889, SPOTS.brown[1]]], side, 0.1).slice(1);
  return table('Cue ball up the table and back with right side, then left side', [
    line(up, 'cueBall'),
    line(returns('right'), 'result'),
    line(returns('left'), 'objectBall'),
    ball(SPOTS.brown, 'white', 55),
    text([1080, 2700], 'Right side', { tone: 'result' }),
    text([700, 2700], 'Left side', { tone: 'objectBall', align: 'end' }),
    text([889, 3350], 'Cue ball only', { align: 'middle' }),
  ]);
}
