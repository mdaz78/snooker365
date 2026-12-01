import {
  BREAK_STEP,
  POT_STEP,
  ZONE_STEP,
  breakDrill,
  clearColours,
  redsDrill,
  shotDrill,
  upAndDown,
} from '../drills.ts';
import { layoutDiagram, lineUp } from '../diagrams.ts';
import {
  TEN_OPEN_REDS,
  FIFTEEN_OPEN_REDS,
  PACK,
  REDS_AROUND_BLACK,
  T_SHAPE,
} from './red-layouts.ts';
import type { TeachingWeek } from '../types.ts';

export const CENTURY: TeachingWeek[] = [
  {
    number: 40,
    title: 'Anatomy of a century',
    coachingPoints: [
      '12 reds with blacks plus colours passes 100.',
      'Split the job into blocks of 25.',
      'One shot at a time inside each block.',
    ],
    techniques: ['breaks', 'black'],
    drills: [
      redsDrill(
        'Plan twelve reds',
        FIFTEEN_OPEN_REDS.slice(0, 12),
        40,
        'Set a block target of 25, then 50.',
      ),
      shotDrill(
        'Black precision',
        { ball: 'black', pocket: 'TL', cut: 30, distance: 400, after: 'stun', run: 300, zone: 120 },
        [ZONE_STEP],
        6,
      ),
    ],
  },
  {
    number: 41,
    title: 'Scoring heavily on the black',
    coachingPoints: [
      'Stay on the correct side of the black.',
      'Clear reds below the black first.',
      'Reset your routine every five shots.',
    ],
    techniques: ['lineup', 'black'],
    drills: [
      breakDrill(
        'Full line-up',
        lineUp,
        'Colours on spots. 15 reds down the middle: 3, 5 and 7.',
        [BREAK_STEP, 'Favour the black. Record your best.'],
        45,
      ),
      shotDrill(
        'Black from the other side',
        {
          ball: 'black',
          pocket: 'TR',
          cut: -30,
          distance: 400,
          after: 'stun',
          run: 300,
          zone: 120,
        },
        [ZONE_STEP],
        6,
      ),
    ],
  },
  {
    number: 42,
    title: 'Switching between black and pink',
    coachingPoints: [
      'Change colour to improve the angle.',
      'Check the pink pockets before choosing.',
      'Never force position back to the black.',
    ],
    techniques: ['tdrill', 'position'],
    drills: [
      redsDrill('T drill with target', T_SHAPE, 48, 'Use at least three pinks in each attempt.'),
      shotDrill(
        'Pink precision',
        { ball: 'pink', pocket: 'TL', cut: 28, distance: 450, after: 'stun', run: 400, zone: 150 },
        [ZONE_STEP],
        6,
      ),
    ],
  },
  {
    number: 43,
    title: 'Early pack management',
    coachingPoints: [
      'Look for a split by your third red.',
      'Choose the colour that gives the best angle into the pack.',
      'Keep two loose reds available.',
    ],
    techniques: ['splitblack', 'splitblue'],
    drills: [
      breakDrill(
        'Early split',
        layoutDiagram(
          PACK.slice(0, 10).concat([
            [400, 700],
            [1380, 700],
            [520, 1100],
            [1260, 1100],
            [889, 1300],
          ]),
          { redRadius: 30, cue: [1450, 1950] },
        ),
        '10 reds packed behind the pink, 5 loose reds.',
        [BREAK_STEP, 'Make your split within the first four reds.'],
        40,
      ),
      shotDrill(
        'Cannon angle',
        {
          ball: 'blue',
          pocket: 'ML',
          cut: 40,
          distance: 450,
          after: 'natural',
          run: 1000,
          zone: 200,
        },
        [ZONE_STEP],
        5,
      ),
    ],
  },
  {
    number: 44,
    title: 'Concentration through 25+ shots',
    coachingPoints: [
      'Use the same breathing on every walk-in.',
      'Do not look at the score mid-block.',
      'After a loose positional shot, slow down.',
    ],
    techniques: ['lineup', 'cueing'],
    drills: [
      breakDrill(
        'Line-up with restart rule',
        lineUp,
        'Full line-up.',
        [BREAK_STEP, 'Restart the routine if you rush. Record your best.'],
        50,
      ),
      upAndDown(6),
    ],
  },
  {
    number: 45,
    title: 'Handling the 50 barrier',
    coachingPoints: [
      'Treat 50 as just another point on the way.',
      'Play the percentage shot.',
      'Keep the same pace you had at 10.',
    ],
    techniques: ['breaks', 'black'],
    drills: [
      breakDrill(
        'Start at 50',
        layoutDiagram(TEN_OPEN_REDS.slice(0, 7), { cue: [1450, 1950] }),
        '7 reds as shown, colours on spots.',
        ['Begin counting at 50 and add your break.', 'Record the total.'],
        74,
        { startsAt: 50 },
      ),
      shotDrill(
        'Pressure black',
        { ball: 'black', pocket: 'TL', cut: 30, distance: 450, after: 'stun', run: 300, zone: 150 },
        ['Treat each try as ball number 14.', ZONE_STEP],
        7,
      ),
    ],
  },
  {
    number: 46,
    title: 'Handling the 70 barrier',
    coachingPoints: [
      'Expect nerves; slow the walk-in.',
      'Stay with your routine, not the number.',
      'Choose safer position over perfect position.',
    ],
    techniques: ['breaks', 'colours'],
    drills: [
      breakDrill(
        'Start at 70',
        layoutDiagram(TEN_OPEN_REDS.slice(0, 6), { cue: [1450, 1950] }),
        '6 reds as shown, colours on spots.',
        ['Begin counting at 70 and add your break.', 'Record the total.'],
        94,
        { startsAt: 70 },
      ),
      clearColours(20),
    ],
  },
  {
    number: 47,
    title: 'Fixing your most common miss',
    coachingPoints: [
      'Look back at your logged results.',
      'Pick the one shot that fails most.',
      'Slow practice, then normal pace.',
    ],
    techniques: ['long', 'angles'],
    drills: [
      shotDrill(
        'Weakness block: long pot',
        { ball: 'blue', pocket: 'TL', cut: 0, distance: 900 },
        ['Swap in your own weakest shot if different.', POT_STEP],
        5,
      ),
      shotDrill(
        'Weakness block: middle pocket',
        { ball: 'blue', pocket: 'ML', cut: 35, distance: 600 },
        [POT_STEP],
        6,
      ),
    ],
  },
  {
    number: 48,
    title: 'Pressure practice',
    coachingPoints: [
      'One visit only, like a match.',
      'Do the full routine on the first ball.',
      'Accept the result and reset.',
    ],
    techniques: ['breaks', 'black'],
    drills: [
      redsDrill(
        'One-visit challenge',
        TEN_OPEN_REDS.slice(2, 8),
        32,
        'One visit per layout. Reset and go again.',
      ),
      shotDrill(
        'Must-pot black',
        { ball: 'black', pocket: 'TR', cut: -30, distance: 600 },
        ['Say "match ball" before each try.', POT_STEP],
        7,
      ),
    ],
  },
  {
    number: 49,
    title: 'Match-play scoring',
    coachingPoints: [
      'Score when the chance is clean.',
      'Play safe when it is not.',
      'Log every break over 20.',
    ],
    techniques: ['breaks', 'long'],
    drills: [
      breakDrill(
        'Best of 7 or open table',
        lineUp,
        'Play a match with a partner, or use the line-up alone.',
        ['Record your best break from the session.'],
        50,
      ),
      shotDrill(
        'Opening red',
        { at: [500, 900], pocket: 'TL', cut: 15, distance: 1500 },
        [POT_STEP],
        4,
      ),
    ],
  },
  {
    number: 50,
    title: 'Peak week',
    coachingPoints: [
      'Short, sharp practice. Stop while fresh.',
      'No technique changes now.',
      'Sleep and routine matter this week.',
    ],
    techniques: ['black', 'cueing'],
    drills: [
      redsDrill('Confidence breaks', REDS_AROUND_BLACK, 50, 'Quality over number of attempts.'),
      upAndDown(6),
    ],
  },
  {
    number: 51,
    title: 'Century attempts',
    coachingPoints: [
      'Start with the easiest opening.',
      'Think in blocks of 25.',
      'A miss is information. Reset calmly.',
    ],
    techniques: ['breaks', 'colours'],
    drills: [
      redsDrill(
        'Open table, fifteen reds',
        FIFTEEN_OPEN_REDS,
        70,
        'Every attempt is a century attempt.',
      ),
      clearColours(22),
    ],
  },
];
