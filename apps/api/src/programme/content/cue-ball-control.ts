import {
  ZONE_STEP,
  breakDrill,
  clearColours,
  countDrill,
  redsDrill,
  shotDrill,
} from '../drills.ts';
import { layoutDiagram } from '../diagrams.ts';
import { REDS_AROUND_PINK } from './red-layouts.ts';
import type { TeachingWeek } from '../types.ts';

export const CUE_BALL_CONTROL: TeachingWeek[] = [
  {
    number: 14,
    title: 'The natural angle',
    coachingPoints: [
      'A rolling cue ball at half-ball turns about 34 degrees.',
      'Predict the finish before you play.',
      'Medium pace, no side, just above centre.',
    ],
    techniques: ['natural', 'natural'],
    drills: [
      shotDrill(
        'Predict from the blue',
        {
          ball: 'blue',
          pocket: 'ML',
          cut: 30,
          distance: 450,
          after: 'natural',
          run: 900,
          zone: 220,
        },
        ['Say where it will finish, then play.', ZONE_STEP],
        4,
      ),
      shotDrill(
        'Predict from the pink',
        {
          ball: 'pink',
          pocket: 'TL',
          cut: 30,
          distance: 450,
          after: 'natural',
          run: 700,
          zone: 220,
        },
        [ZONE_STEP],
        4,
      ),
    ],
  },
  {
    number: 15,
    title: 'Stun run-through',
    coachingPoints: [
      'Strike just above the stun point so the ball rolls on a little.',
      'Use it on nearly straight pots.',
      'Control the distance with pace, not height.',
    ],
    techniques: ['runthrough', 'runthrough'],
    drills: [
      shotDrill(
        'Run-through on the blue',
        { ball: 'blue', pocket: 'TL', cut: 6, distance: 350, after: 'follow', run: 300, zone: 160 },
        [ZONE_STEP],
        5,
      ),
      shotDrill(
        'Run-through on the black',
        {
          ball: 'black',
          pocket: 'TL',
          cut: 10,
          distance: 350,
          after: 'follow',
          run: 220,
          zone: 150,
        },
        [ZONE_STEP],
        5,
      ),
    ],
  },
  {
    number: 16,
    title: 'Deep screw and stun-screw',
    coachingPoints: [
      'More distance back needs timing, not more force.',
      'Stun-screw: strike a little below centre for a short pull.',
      'Keep the grip loose at contact.',
    ],
    techniques: ['deepscrew', 'stunscrew'],
    drills: [
      shotDrill(
        'Deep screw',
        { ball: 'blue', pocket: 'ML', cut: 20, distance: 450, after: 'screw', run: 700, zone: 220 },
        [ZONE_STEP],
        3,
      ),
      shotDrill(
        'Stun-screw',
        { ball: 'pink', pocket: 'TL', cut: 30, distance: 400, after: 'screw', run: 450, zone: 220 },
        [ZONE_STEP],
        4,
      ),
    ],
  },
  {
    number: 17,
    title: 'Using one cushion',
    coachingPoints: [
      'Pick the point on the cushion you want to hit.',
      'The ball leaves roughly at the angle it arrived.',
      'Let the cushion do the work.',
    ],
    techniques: ['cushion', 'cushion'],
    drills: [
      shotDrill(
        'Black and off one cushion',
        {
          ball: 'black',
          pocket: 'TL',
          cut: 20,
          distance: 450,
          after: 'natural',
          run: 1000,
          zone: 230,
        },
        [ZONE_STEP],
        4,
      ),
      shotDrill(
        'Blue and off one cushion',
        { ball: 'blue', pocket: 'ML', cut: 35, distance: 450, after: 'stun', run: 1100, zone: 260 },
        [ZONE_STEP],
        4,
      ),
    ],
  },
  {
    number: 18,
    title: 'Two and three cushions',
    coachingPoints: [
      'Play into space, away from other balls and pockets.',
      'Running along a path is safer than crossing it.',
      'Keep the pace even and note where it stops.',
    ],
    techniques: ['cushion', 'cushion'],
    drills: [
      shotDrill(
        'Round from the pink',
        {
          ball: 'pink',
          pocket: 'TL',
          cut: 40,
          distance: 450,
          after: 'natural',
          run: 2500,
          zone: 280,
        },
        [ZONE_STEP],
        3,
      ),
      shotDrill(
        'Round from the black',
        {
          ball: 'black',
          pocket: 'TL',
          cut: 15,
          distance: 450,
          after: 'natural',
          run: 2500,
          zone: 280,
        },
        [ZONE_STEP],
        3,
      ),
    ],
  },
  {
    number: 19,
    title: 'Side: basics and throw',
    coachingPoints: [
      'Learn plain ball first; add side only when needed.',
      'Side changes the angle off a cushion.',
      'Aim may need adjusting: the cue ball can push off line and curve back.',
    ],
    techniques: ['side', 'side'],
    drills: [
      countDrill(
        'Side off the cushion',
        layoutDiagram([], {
          colours: [],
          cue: [1000, 2500],
          paths: [
            [
              [
                [1000, 2500],
                [1751, 2000],
                [1000, 1500],
              ],
              'cueBall',
            ],
            [
              [
                [1751, 2000],
                [500, 1650],
              ],
              'result',
            ],
            [
              [
                [1751, 2000],
                [1400, 1450],
              ],
              'objectBall',
            ],
          ],
          labels: [
            [880, 1420, 'Plain'],
            [150, 1580, 'Narrower'],
            [1300, 1340, 'Wider'],
          ],
        }),
        'Cue ball as shown. Hit the same cushion point each try.',
        [
          '5 tries plain, then right side, then left side.',
          'It counts if you hit the cushion point and see the change.',
        ],
        6,
        'Clean tries',
      ),
      shotDrill(
        'Black with side',
        {
          ball: 'black',
          pocket: 'TR',
          cut: -20,
          distance: 400,
          after: 'natural',
          run: 1000,
          zone: 250,
        },
        ['Use a touch of side to widen or narrow the cushion angle.', ZONE_STEP],
        3,
      ),
    ],
  },
  {
    number: 20,
    title: 'Playing into the line of position',
    coachingPoints: [
      'Choose a shot whose path runs through the good area.',
      'A long scoring area forgives pace errors.',
      'Avoid crossing the ideal line.',
    ],
    techniques: ['position', 'position'],
    drills: [
      shotDrill(
        'Into line from the blue',
        {
          ball: 'blue',
          pocket: 'ML',
          cut: 35,
          distance: 450,
          after: 'natural',
          run: 1300,
          zone: 350,
        },
        [ZONE_STEP],
        5,
      ),
      shotDrill(
        'Into line from the pink',
        {
          ball: 'pink',
          pocket: 'TR',
          cut: -30,
          distance: 450,
          after: 'natural',
          run: 750,
          zone: 260,
        },
        [ZONE_STEP],
        5,
      ),
    ],
  },
  {
    number: 21,
    title: 'Black ball positions',
    coachingPoints: [
      'Aim to stay below the black.',
      'Leave a small angle, not a straight shot.',
      'Stun is your main shot here.',
    ],
    techniques: ['black', 'black'],
    drills: [
      breakDrill(
        'Five reds and the black',
        layoutDiagram(
          [
            [640, 420],
            [760, 520],
            [889, 580],
            [1018, 520],
            [1138, 420],
          ],
          { colours: ['black'], cue: [1250, 800] },
        ),
        'Black on its spot, 5 reds below it.',
        ['Pot red, black, red, black.', 'Restart after a miss.'],
        24,
      ),
      shotDrill(
        'Hold below the black',
        { ball: 'black', pocket: 'TL', cut: 30, distance: 400, after: 'stun', run: 250, zone: 150 },
        [ZONE_STEP],
        6,
      ),
    ],
  },
  {
    number: 22,
    title: 'Pink ball positions',
    coachingPoints: [
      'The pink can go to four pockets: use that.',
      'Leave an angle towards the next red.',
      'Stay clear of the black side reds.',
    ],
    techniques: ['position', 'position'],
    drills: [
      breakDrill(
        'Five reds and the pink',
        layoutDiagram(REDS_AROUND_PINK, { colours: ['pink'], cue: [1350, 1300] }),
        'Pink on its spot, 5 reds around it.',
        ['Pot red, pink, red, pink.', 'Restart after a miss.'],
        20,
      ),
      shotDrill(
        'Control from the pink',
        { ball: 'pink', pocket: 'TL', cut: 25, distance: 450, after: 'stun', run: 350, zone: 180 },
        [ZONE_STEP],
        6,
      ),
    ],
  },
  {
    number: 23,
    title: 'Blue and baulk colours',
    coachingPoints: [
      'From a baulk colour, plan the route back to the reds.',
      'Blue gives access to both ends.',
      'A natural angle is the easiest way up the table.',
    ],
    techniques: ['position', 'position'],
    drills: [
      shotDrill(
        'Blue back to the reds',
        {
          ball: 'blue',
          pocket: 'ML',
          cut: 35,
          distance: 450,
          after: 'natural',
          run: 1200,
          zone: 350,
        },
        [ZONE_STEP],
        5,
      ),
      shotDrill(
        'Green and up the table',
        {
          ball: 'green',
          pocket: 'BL',
          cut: 35,
          distance: 500,
          after: 'natural',
          run: 1600,
          zone: 300,
        },
        [ZONE_STEP],
        4,
      ),
    ],
  },
  {
    number: 24,
    title: 'Clearing the colours',
    coachingPoints: [
      'Think about the next ball before this one.',
      'Yellow, green, brown set up the blue: take your time there.',
      'Leave an angle on the blue to reach the pink.',
    ],
    techniques: ['colours', 'position'],
    drills: [
      clearColours(14),
      shotDrill(
        'Blue to pink',
        { ball: 'blue', pocket: 'ML', cut: 25, distance: 450, after: 'stun', run: 550, zone: 220 },
        [ZONE_STEP],
        6,
      ),
    ],
  },
  {
    number: 25,
    title: 'Planning three shots ahead',
    coachingPoints: [
      'Name this ball, the next, and the one after.',
      'Pick the colour that leads to your next red.',
      'Change the plan as soon as position changes.',
    ],
    techniques: ['position', 'colours'],
    drills: [
      redsDrill(
        'Four reds, call your shots',
        [
          [560, 480],
          [1220, 460],
          [620, 720],
          [1180, 760],
        ],
        20,
        'Say the next two balls aloud before each shot.',
      ),
      clearColours(16),
    ],
  },
];
