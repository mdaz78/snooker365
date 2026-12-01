import {
  BREAK_STEP,
  POT_STEP,
  ZONE_STEP,
  breakDrill,
  clearColours,
  countDrill,
  redsDrill,
  shotDrill,
} from '../drills.ts';
import { layoutDiagram } from '../diagrams.ts';
import { CUSHION_REDS, TEN_OPEN_REDS, PACK, REDS_AROUND_BLACK, T_SHAPE } from './red-layouts.ts';
import type { TeachingWeek } from '../types.ts';

export const BREAK_BUILDING: TeachingWeek[] = [
  {
    number: 27,
    title: 'The line-up',
    coachingPoints: [
      'Start with reds that open space.',
      'Use the black and pink most.',
      'Never leave yourself straight on a colour.',
    ],
    techniques: ['lineup', 'black'],
    drills: [
      redsDrill(
        'Short line-up',
        [
          [889, 430],
          [889, 540],
          [889, 650],
          [889, 760],
          [889, 1040],
          [889, 1180],
          [889, 1320],
          [889, 1460],
          [889, 1600],
        ],
        24,
        'Start again after a miss. Record your best.',
      ),
      shotDrill(
        'Stun on the black',
        {
          ball: 'black',
          pocket: 'TR',
          cut: -25,
          distance: 400,
          after: 'stun',
          run: 300,
          zone: 150,
        },
        [ZONE_STEP],
        6,
      ),
    ],
  },
  {
    number: 28,
    title: 'Holding position on the black',
    coachingPoints: [
      'Small cue ball movements keep control.',
      'Take reds that keep you near the black.',
      'Use soft stun and gentle follow.',
    ],
    techniques: ['black', 'black'],
    drills: [
      redsDrill(
        'Ten reds around the black',
        REDS_AROUND_BLACK,
        32,
        'Use only the black as your colour.',
      ),
      shotDrill(
        'Gentle follow on the black',
        {
          ball: 'black',
          pocket: 'TL',
          cut: 12,
          distance: 350,
          after: 'follow',
          run: 250,
          zone: 150,
        },
        [ZONE_STEP],
        6,
      ),
    ],
  },
  {
    number: 29,
    title: 'Pink and black combined',
    coachingPoints: [
      'Switch colours only when it makes the next red easier.',
      'Take the pink when the black angle is wrong.',
      'Clear awkward reds while you have a good angle.',
    ],
    techniques: ['tdrill', 'position'],
    drills: [
      redsDrill('T drill', T_SHAPE, 32, 'Use pink and black. Record your best.'),
      shotDrill(
        'Pink to the next red',
        { ball: 'pink', pocket: 'TL', cut: 30, distance: 450, after: 'stun', run: 400, zone: 200 },
        [ZONE_STEP],
        6,
      ),
    ],
  },
  {
    number: 30,
    title: 'Choosing the right red',
    coachingPoints: [
      'Take reds that block other reds first.',
      'Prefer a red that leaves two colour options.',
      'Leave easy reds as insurance.',
    ],
    techniques: ['breaks', 'natural'],
    drills: [
      redsDrill('Open table, ten reds', TEN_OPEN_REDS, 36, 'Name why you chose each red.'),
      shotDrill(
        'Natural angle to a colour',
        {
          ball: 'pink',
          pocket: 'TR',
          cut: -30,
          distance: 450,
          after: 'natural',
          run: 600,
          zone: 220,
        },
        [ZONE_STEP],
        6,
      ),
    ],
  },
  {
    number: 31,
    title: 'Splitting the pack from the black',
    coachingPoints: [
      'Pot first, split second: never miss the black.',
      'Aim to hit the side of the pack.',
      'Keep enough pace to come out of the reds.',
    ],
    techniques: ['splitblack', 'follow'],
    drills: [
      breakDrill(
        'Pack split from black',
        layoutDiagram(PACK, { redRadius: 26, cue: [1300, 520] }),
        'Full pack behind the pink. Black on its spot.',
        ['Pot a loose red or start on the black, then cannon into the pack.', BREAK_STEP],
        24,
      ),
      shotDrill(
        'Black with a firm follow',
        {
          ball: 'black',
          pocket: 'TL',
          cut: 25,
          distance: 400,
          after: 'follow',
          run: 900,
          zone: 200,
        },
        [ZONE_STEP],
        5,
      ),
    ],
  },
  {
    number: 32,
    title: 'Splitting from blue and pink',
    coachingPoints: [
      'Split when the pot is easy and the angle is natural.',
      'Have a safe red ready as insurance.',
      'Do not smash: controlled pace keeps reds near scoring areas.',
    ],
    techniques: ['splitblue', 'splitblue'],
    drills: [
      breakDrill(
        'Pack split from blue',
        layoutDiagram(PACK, { redRadius: 26, cue: [1350, 2050] }),
        'Full pack behind the pink, colours on spots.',
        ['Plan one split from the blue or pink.', BREAK_STEP],
        24,
      ),
      shotDrill(
        'Blue into the reds',
        {
          ball: 'blue',
          pocket: 'ML',
          cut: 35,
          distance: 450,
          after: 'natural',
          run: 900,
          zone: 220,
        },
        [ZONE_STEP],
        5,
      ),
    ],
  },
  {
    number: 33,
    title: 'Developing awkward balls',
    coachingPoints: [
      'Spot problem balls at the start of the visit.',
      'Move cushion reds early with a small cannon.',
      'Never leave all problems to the end.',
    ],
    techniques: ['breaks', 'alongcushion'],
    drills: [
      redsDrill('Cushion reds', CUSHION_REDS, 24, 'Free or pot each cushion red.'),
      shotDrill(
        'Red along the cushion',
        { at: [55, 800], pocket: 'TL', cut: -20, distance: 500 },
        ['Strike cleanly at medium pace.', POT_STEP],
        5,
      ),
    ],
  },
  {
    number: 34,
    title: 'Recovery shots',
    coachingPoints: [
      'When out of position, take the simplest way back.',
      'A high-value colour is not always the right one.',
      'Use baulk colours to rescue a break.',
    ],
    techniques: ['position', 'position'],
    drills: [
      shotDrill(
        'Brown back to the reds',
        {
          ball: 'brown',
          pocket: 'BL',
          cut: 35,
          distance: 500,
          after: 'natural',
          run: 2000,
          zone: 400,
        },
        [ZONE_STEP],
        4,
      ),
      shotDrill(
        'Long way back to the black',
        {
          ball: 'blue',
          pocket: 'ML',
          cut: 45,
          distance: 450,
          after: 'natural',
          run: 1450,
          zone: 300,
        },
        [ZONE_STEP],
        3,
      ),
    ],
  },
  {
    number: 35,
    title: 'Plants and doubles',
    coachingPoints: [
      'Plant: check the two reds point at the pocket.',
      'Double: picture the pocket mirrored behind the cushion.',
      'Play these only when the odds are good.',
    ],
    techniques: ['plant', 'double'],
    drills: [
      countDrill(
        'Set plant',
        layoutDiagram([], {
          colours: [],
          extraBalls: [
            ['red', 330, 330, 27],
            ['red', 368, 368, 27],
          ],
          cue: [800, 620],
          paths: [
            [
              [
                [330, 330],
                [40, 40],
              ],
              'objectBall',
            ],
            [
              [
                [775, 605],
                [390, 375],
              ],
              'cueBall',
            ],
          ],
        }),
        'Two touching reds in line with the top left pocket.',
        ['Strike the nearer red so the far one drops.'],
        6,
      ),
      countDrill(
        'Middle pocket double',
        layoutDiagram([], {
          colours: [],
          extraBalls: [['red', 1300, 1500]],
          cue: [850, 1195],
          paths: [
            [
              [
                [850, 1195],
                [1248, 1493],
              ],
              'cueBall',
            ],
            [
              [
                [1300, 1500],
                [1751, 1558],
                [25, 1784],
              ],
              'objectBall',
            ],
          ],
        }),
        'Red and cue ball as shown.',
        ['Double the red off the right cushion into the left middle.'],
        3,
      ),
    ],
  },
  {
    number: 36,
    title: 'Long pot to open a break',
    coachingPoints: [
      'Take the long red when a miss will not leave much.',
      'Plan the colour before you strike.',
      'Stay completely still.',
    ],
    techniques: ['long', 'long'],
    drills: [
      shotDrill(
        'Long red and hold',
        {
          at: [560, 800],
          pocket: 'TL',
          cut: 10,
          distance: 1700,
          after: 'stun',
          run: 350,
          zone: 300,
        },
        [ZONE_STEP],
        3,
      ),
      shotDrill(
        'Long red and screw',
        {
          at: [1200, 900],
          pocket: 'TR',
          cut: -8,
          distance: 1500,
          after: 'screw',
          run: 500,
          zone: 300,
        },
        [ZONE_STEP],
        3,
      ),
    ],
  },
  {
    number: 37,
    title: 'When to play safe',
    coachingPoints: [
      'Ask: would I take this pot to win a match?',
      'A good safety leaves distance and cover.',
      'Thin contact sends the cue ball back to baulk.',
    ],
    techniques: ['safety', 'safety'],
    drills: [
      countDrill(
        'Thin safety to baulk',
        layoutDiagram([], {
          colours: [],
          extraBalls: [['red', 420, 900]],
          cue: [1300, 3000],
          paths: [
            [
              [
                [1300, 3000],
                [466, 874],
              ],
              'cueBall',
            ],
            [
              [
                [466, 874],
                [560, 27],
                [780, 3280],
              ],
              'result',
            ],
          ],
          zones: [[[780, 3250], 300]],
        }),
        'Red and cue ball as shown.',
        [
          'Clip the red thinly and return the cue ball to baulk.',
          'Adjust the contact until the path works on your table.',
        ],
        5,
        'Cue ball in baulk',
      ),
      shotDrill(
        'Pot or safe test',
        { at: [600, 1100], pocket: 'TL', cut: 30, distance: 1200 },
        ['Pot this red. Note honestly if you would attempt it in a match.', POT_STEP],
        3,
      ),
    ],
  },
  {
    number: 38,
    title: 'Table reading',
    coachingPoints: [
      'Walk round the table before the first shot.',
      'Find the problem balls and the scoring area.',
      'Plan the first 8 shots, then review.',
    ],
    techniques: ['breaks', 'colours'],
    drills: [
      redsDrill(
        'Map a break, then play',
        TEN_OPEN_REDS,
        40,
        'Write or say your first 8 balls before starting.',
      ),
      clearColours(18),
    ],
  },
];
