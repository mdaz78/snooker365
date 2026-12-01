/** Drill diagrams, described as shapes so that any client can draw them. */
import {
  TABLE,
  type BallColour,
  type Diagram,
  type Point,
  type Shape,
  type Tone,
} from '@snooker365/shared';
import { POCKETS, SPOTS, roundPoint, shotGeometry, type Shot, type SpotColour } from './table.ts';

export const ball = (at: Point, colour: BallColour, radius = 55): Shape => ({
  type: 'ball',
  at: roundPoint(at),
  colour,
  radius,
});

export const line = (points: Point[], tone: Tone, { dashed = true, width = 18 } = {}): Shape => ({
  type: 'line',
  points: points.map(roundPoint),
  tone,
  dashed,
  width,
});

export const text = (
  at: Point,
  value: string,
  { tone = 'cueBall' as Tone, align = 'start' as 'start' | 'middle' | 'end', size = 100 } = {},
): Shape => ({ type: 'text', at: roundPoint(at), text: value, tone, align, size });

export const zone = (at: Point, radius: number): Shape => ({
  type: 'zone',
  at: roundPoint(at),
  radius,
});

export const pocketRing = (at: Point, radius = 112): Shape => ({ type: 'pocketRing', at, radius });

/** A label near a point, kept far enough from the side cushions to stay readable. */
export const label = (near: Point, value: string, tone: Tone = 'cueBall', below = 175): Shape =>
  text([Math.max(260, Math.min(TABLE.width - 260, near[0])), near[1] + below], value, {
    tone,
    align: 'middle',
  });

export const table = (
  description: string,
  shapes: Shape[],
  view: 'full' | 'topLeftCorner' = 'full',
): Diagram => ({ kind: 'table', description, view, shapes });

const spotBall = (colour: SpotColour) => ball(SPOTS[colour], colour, 48);
const ALL_COLOURS: SpotColour[] = ['black', 'pink', 'blue', 'brown', 'green', 'yellow'];

/** One pot, with the cue ball's target area when the drill asks for position. */
export function shotDiagram(shot: Shot): Diagram {
  const { object, contact, cueBall, path, finish } = shotGeometry(shot);
  const colour = shot.ball ?? 'red';
  const shapes: Shape[] = [
    pocketRing(POCKETS[shot.pocket]),
    line([object, POCKETS[shot.pocket]], 'objectBall'),
    line([cueBall, contact], 'cueBall'),
  ];
  if (path) shapes.push(line(path, 'result'));
  if (shot.after) shapes.push(zone(finish, shot.zone ?? 200));
  shapes.push(ball(object, colour, 50), ball(cueBall, 'white', 50), label(cueBall, 'Cue ball'));
  if (shot.after) {
    shapes.push(
      path
        ? label(finish, 'Finish', 'result', 35)
        : label(finish, 'Stop', 'result', object[1] < finish[1] ? 260 : -120),
    );
  }
  return table(`Pot the ${colour} into the highlighted pocket`, shapes);
}

export interface Layout {
  /** Colours shown on their spots. All six unless listed. */
  colours?: SpotColour[];
  cue?: Point;
  redRadius?: number;
  extraBalls?: [colour: BallColour, x: number, y: number, radius?: number][];
  paths?: [points: Point[], tone: Tone][];
  zones?: [at: Point, radius: number][];
  labels?: [x: number, y: number, text: string][];
  description?: string;
}

/** Several balls placed on the table. */
export function layoutDiagram(reds: Point[], layout: Layout = {}): Diagram {
  const { cue } = layout;
  return table(layout.description ?? 'Ball positions', [
    ...(layout.paths ?? []).map(([points, tone]) => line(points, tone)),
    ...(layout.zones ?? []).map(([at, radius]) => zone(at, radius)),
    ...reds.map((at) => ball(at, 'red', layout.redRadius ?? 38)),
    ...(layout.colours ?? ALL_COLOURS).map(spotBall),
    ...(layout.extraBalls ?? []).map(([colour, x, y, radius]) =>
      ball([x, y], colour, radius ?? 48),
    ),
    ...(cue ? [ball(cue, 'white', 48), label(cue, 'Cue ball')] : []),
    ...(layout.labels ?? []).map(([x, y, value]) => text([x, y], value)),
  ]);
}

/** The highlighted pocket and pot line shared by the two drills on the blue. */
const blueToTopLeft: Shape[] = [
  pocketRing([0, 0]),
  line(
    [
      [889, 1784],
      [60, 120],
    ],
    'objectBall',
  ),
];

const blueLabels = (cueLabel: Shape): Shape[] => [
  text([180, 100], 'Pot here', { tone: 'objectBall' }),
  text([790, 1760], 'Blue', { align: 'end' }),
  cueLabel,
];

export const stance: Diagram = { kind: 'stance', description: 'Top view of a right-handed stance' };

export const camera: Diagram = {
  kind: 'camera',
  description: 'Phone placed in front of you, facing along the cue',
};

export const baulkLine = table('Cue resting along the baulk line', [
  line(
    [
      [-120, 2832],
      [1250, 2832],
    ],
    'cueStick',
    { dashed: false, width: 34 },
  ),
  { type: 'dot', at: [1265, 2832], radius: 26, tone: 'result' },
  line(
    [
      [450, 2650],
      [1050, 2650],
    ],
    'objectBall',
    { dashed: false },
  ),
  {
    type: 'arrowhead',
    points: [
      [400, 2650],
      [500, 2600],
      [500, 2700],
    ],
    tone: 'objectBall',
  },
  {
    type: 'arrowhead',
    points: [
      [1100, 2650],
      [1000, 2600],
      [1000, 2700],
    ],
    tone: 'objectBall',
  },
  text([750, 2520], 'Swing along the line', { align: 'middle' }),
  text([889, 3350], 'No ball', { align: 'middle' }),
]);

export const upAndDownSpots = table('Cue ball from the brown spot up the table and back', [
  line(
    [
      [860, 2760],
      [860, 70],
    ],
    'cueBall',
  ),
  line(
    [
      [920, 70],
      [920, 2900],
    ],
    'objectBall',
  ),
  {
    type: 'arrowhead',
    points: [
      [860, 40],
      [815, 150],
      [905, 150],
    ],
    tone: 'cueBall',
  },
  {
    type: 'arrowhead',
    points: [
      [920, 2945],
      [875, 2835],
      [965, 2835],
    ],
    tone: 'objectBall',
  },
  line(
    [
      [889, 2975],
      [889, 3680],
    ],
    'cueStick',
    { dashed: false, width: 30 },
  ),
  ball(SPOTS.brown, 'white'),
  text([1000, 359], 'Black spot'),
  text([1000, 927], 'Pink spot'),
  text([1000, 1819], 'Blue spot'),
  text([1000, 2760], 'Cue ball'),
  text([80, 230], '1 Up'),
  text([1050, 2450], '2 Back', { tone: 'objectBall' }),
]);

export const straightPot = table(
  'Blue on its spot, cue ball 50 cm behind, in line with the top left pocket',
  [
    ...blueToTopLeft,
    line(
      [
        [1112, 2232],
        [889, 1784],
      ],
      'cueBall',
    ),
    ball(SPOTS.blue, 'blue'),
    ball([1112, 2232], 'white'),
    ...blueLabels(text([1200, 2270], 'Cue ball')),
    text([1090, 2010], '50 cm'),
  ],
);

export const stopShot = table('Stop shot: cue ball stops where it meets the blue', [
  ...blueToTopLeft,
  line(
    [
      [1112, 2232],
      [942, 1891],
    ],
    'cueBall',
  ),
  { type: 'ghost', at: [942, 1891], radius: 62 },
  ball(SPOTS.blue, 'blue'),
  ball([1112, 2232], 'white'),
  ...blueLabels(text([1200, 2270], 'Cue ball')),
  text([1060, 1930], 'Stop here'),
]);

export const shortStraightPot = table(
  'Close view of the top left corner: red 30 cm from the pocket, cue ball 30 cm behind',
  [
    pocketRing([0, 0], 110),
    line(
      [
        [424, 424],
        [40, 40],
      ],
      'cueBall',
      { width: 8 },
    ),
    ball([212, 212], 'red', 36),
    ball([424, 424], 'white', 36),
    text([265, 215], 'Red', { size: 48 }),
    text([478, 435], 'Cue ball', { size: 48 }),
    text([75, 235], '30 cm', { tone: 'objectBall', align: 'middle', size: 44 }),
    text([250, 390], '30 cm', { tone: 'objectBall', align: 'middle', size: 44 }),
    text([150, 60], 'Pocket', { tone: 'objectBall', size: 48 }),
  ],
  'topLeftCorner',
);

const LINE_UP_REDS = [
  70, 150, 230, 410, 508, 606, 704, 802, 995, 1109, 1223, 1337, 1451, 1565, 1679,
];

export const lineUp = table('Line-up: 15 reds down the middle with all colours on their spots', [
  ...LINE_UP_REDS.map((y) => ball([889, y], 'red', 36)),
  ...ALL_COLOURS.map(spotBall),
  ball([1300, 2400], 'white', 48),
  text([1000, 180], '3 reds'),
  text([1000, 640], '5 reds'),
  text([1000, 1380], '7 reds'),
  text([1300, 2290], 'Cue ball', { align: 'middle' }),
]);
