/** Playing with side: what it does off a cushion, how it changes the aim, and when to use it. */
import { lessonsFor } from '../../drills.ts';
import { shotDiagram } from '../../diagrams.ts';
import { positionalSideDiagram, sideDiagram, sideUpAndDownDiagram } from '../../match-diagrams.ts';
import type { Shot } from '../../table.ts';

const lesson = lessonsFor('side');
const ZONE = 'It counts if the cue ball finishes in the blue zone.';
const POT_AND_ZONE = 'It counts if the pot drops and the cue ball finishes in the blue zone.';
const CUE_ONLY = 'Only the cue ball is struck. Take the colours off if they are in the way.';

const potSetup = (shot: Shot) =>
  `Place the ${shot.ball ?? 'red'} and cue ball as shown, about ${Math.round((shot.distance ?? 500) / 10)} cm from contact.`;

const rightSidePot: Shot = { at: [450, 450], pocket: 'TL', cut: 0, distance: 450 };
const leftSidePot: Shot = { at: [1328, 450], pocket: 'TR', cut: 0, distance: 450 };
const blackPot: Shot = {
  ball: 'black',
  pocket: 'TR',
  cut: -30,
  distance: 450,
  after: 'natural',
  run: 1500,
};

export const SIDE = [
  lesson(
    'side',
    'Side up and down the table',
    sideUpAndDownDiagram(),
    'Cue ball on the brown spot. No other balls.',
    [
      'Play straight up the table, five tries with right side and five with left.',
      'It counts if the ball comes back on the side you struck.',
    ],
    7,
    'Came off correctly',
  ),
  lesson(
    'runningside',
    'Running side off a side cushion',
    sideDiagram({ cue: [1300, 2400], aim: [27, 1550], run: 2700, side: 'right' }),
    'Cue ball as shown. Mark the cushion point with a chalk cube on the rail.',
    [CUE_ONLY, 'Play right side into the marked point.', ZONE],
    5,
    'Finished in zone',
  ),
  lesson(
    'checkside',
    'Check side off a side cushion',
    sideDiagram({ cue: [1300, 2400], aim: [27, 1550], run: 2300, side: 'left' }),
    'Same cue ball position and cushion point as the running side drill.',
    [CUE_ONLY, 'Play left side into the marked point.', ZONE],
    5,
    'Finished in zone',
  ),
  lesson(
    'rightside',
    'Straight pot with right side',
    shotDiagram(rightSidePot),
    potSetup(rightSidePot),
    ['Strike right of centre on every try.', 'It counts if the red drops.', 'Reset both balls.'],
    5,
    'Pots made',
  ),
  lesson(
    'leftside',
    'Straight pot with left side',
    shotDiagram(leftSidePot),
    potSetup(leftSidePot),
    ['Strike left of centre on every try.', 'It counts if the red drops.', 'Reset both balls.'],
    5,
    'Pots made',
  ),
  lesson(
    'runningside',
    'Black with running side',
    positionalSideDiagram(blackPot, 'right'),
    potSetup(blackPot),
    ['Play right side off the top cushion to come out wider.', POT_AND_ZONE, 'Reset both balls.'],
    4,
    'Potted and in zone',
  ),
  lesson(
    'checkside',
    'Black with check side',
    positionalSideDiagram(blackPot, 'left'),
    potSetup(blackPot),
    [
      'Play left side off the top cushion to come out straighter.',
      POT_AND_ZONE,
      'Reset both balls.',
    ],
    4,
    'Potted and in zone',
  ),
  lesson(
    'runningside',
    'Running side around the table',
    sideDiagram({ cue: [1300, 2800], aim: [27, 1500], run: 4300, side: 'right' }),
    'Cue ball as shown, near the yellow side of baulk.',
    [CUE_ONLY, 'Play right side off two cushions with enough pace to reach the zone.', ZONE],
    4,
    'Finished in zone',
  ),
];
