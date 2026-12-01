/** Safety play: leaving the opponent nothing, first with one thickness of contact, then choosing. */
import { lessonsFor } from '../../drills.ts';
import { contactDiagram, spotted, type PlacedBall } from '../../match-diagrams.ts';
import { TABLE } from '@snooker365/shared';
import type { Contact } from '../../table.ts';

const lesson = lessonsFor('safety');
const SETUP = 'Colours on their spots. Place the red and cue ball as shown.';
const TO_BAULK =
  'It counts if the cue ball finishes behind the baulk line and the red is not left over a pocket.';
const RESET = 'Reset both balls after every try.';

/** The same shot from the other side of the table. */
const mirrored = (shot: Contact): Contact => ({
  ...shot,
  cue: [TABLE.width - shot.cue[0], shot.cue[1]],
  object: [TABLE.width - shot.object[0], shot.object[1]],
  side: shot.side === 'left' ? 'right' : 'left',
});

const thinToBaulk: Contact = {
  cue: [1100, 2980],
  object: [520, 930],
  thickness: 0.08,
  side: 'right',
  after: 'natural',
  cueRun: 4200,
  objectRun: 550,
};
const halfBall: Contact = {
  cue: [1380, 3010],
  object: [280, 810],
  thickness: 0.4,
  side: 'right',
  after: 'natural',
  cueRun: 4650,
  objectRun: 4150,
};
const redToBaulk: Contact = {
  cue: [1170, 760],
  object: [790, 1330],
  thickness: 0.89,
  side: 'right',
  after: 'stun',
  cueRun: 50,
  objectRun: 2500,
};
const onBaulkCushion: Contact = {
  cue: [730, 2430],
  object: [440, 790],
  thickness: 0.05,
  side: 'right',
  after: 'natural',
  cueRun: 4300,
  objectRun: 450,
};
const nearSideCushion: Contact = {
  cue: [700, 2430],
  object: [290, 590],
  thickness: 0.05,
  side: 'right',
  after: 'natural',
  cueRun: 3900,
  objectRun: 300,
};
const threeCushions: Contact = {
  cue: [1430, 2950],
  object: [670, 440],
  thickness: 0.21,
  side: 'left',
  after: 'natural',
  cueRun: 5100,
  objectRun: 1950,
};
const tightOnCushion: Contact = {
  cue: [1300, 2730],
  object: [32, 670],
  thickness: 0.05,
  side: 'right',
  after: 'natural',
  cueRun: 4500,
  objectRun: 300,
};
const awayFromPocket: Contact = {
  cue: [720, 2090],
  object: [150, 340],
  thickness: 0.26,
  side: 'left',
  after: 'natural',
  cueRun: 5350,
  objectRun: 3350,
};
const breakOff: Contact = {
  cue: [980, 2960],
  object: [997, 647],
  thickness: 0.28,
  side: 'right',
  after: 'natural',
  cueRun: 4100,
  objectRun: 2000,
};

/** Fifteen reds as racked for the start of a frame, back row nearest the black. */
const PACK: PlacedBall[] = Array.from({ length: 5 }, (_, row) =>
  Array.from({ length: row + 1 }, (_, i): PlacedBall => {
    const x = Math.round(889 + (i - row / 2) * 54);
    // Drawn at close to real size, so that the rack does not become a blur.
    return ['red', [x, 835 - row * 47], 28];
  }),
).flat();

const isStruck = ([, [x, y]]: PlacedBall) => x === breakOff.object[0] && y === breakOff.object[1];

export const SAFETY = [
  lesson(
    'thinsafety',
    'Thin the red, back to baulk',
    contactDiagram(thinToBaulk),
    SETUP,
    ['Catch the red very thin so it barely moves.', TO_BAULK, RESET],
    5,
    'Safe',
  ),
  lesson(
    'safety',
    'Half-ball, red to the cushion',
    contactDiagram(halfBall),
    SETUP,
    ['Half-ball contact at a firm pace: both balls travel.', TO_BAULK, RESET],
    4,
    'Safe',
  ),
  lesson(
    'stun',
    'Send the red to baulk',
    contactDiagram(redToBaulk),
    SETUP,
    [
      'Hit the red nearly full with stun, so the cue ball holds its place.',
      'It counts if the red finishes behind the baulk line and the cue ball stays in the zone.',
      RESET,
    ],
    4,
    'Safe',
  ),
  lesson(
    'thinsafety',
    'Cue ball tight on the baulk cushion',
    contactDiagram(onBaulkCushion),
    SETUP,
    [
      'Add just enough pace for the cue ball to die on the bottom cushion.',
      'It counts if the cue ball finishes within a hand span of the baulk cushion.',
      RESET,
    ],
    3,
    'On the cushion',
  ),
  lesson(
    'thinsafety',
    'Thin safety near a side cushion',
    contactDiagram(nearSideCushion),
    SETUP,
    ['A thin contact here keeps the red against the cushion.', TO_BAULK, RESET],
    5,
    'Safe',
  ),
  lesson(
    'safety',
    'Round the table to baulk',
    contactDiagram(threeCushions),
    SETUP,
    ['Quarter-ball contact with pace to use three cushions.', TO_BAULK, RESET],
    4,
    'Safe',
  ),
  lesson(
    'thinsafety',
    'Red tight on the cushion',
    contactDiagram(tightOnCushion),
    SETUP,
    [
      'Aim to touch the red, not the cushion first. A thick hit leaves it in the open.',
      TO_BAULK,
      RESET,
    ],
    4,
    'Safe',
  ),
  lesson(
    'safety',
    'Clear a red away from the pocket',
    contactDiagram(awayFromPocket),
    SETUP,
    [
      'The red is close to a pocket: move it well away while the cue ball goes to baulk.',
      TO_BAULK,
      RESET,
    ],
    4,
    'Safe',
  ),
  lesson(
    'breakoff',
    'The break-off',
    contactDiagram(breakOff, {
      others: [...spotted(), ...PACK.filter((red) => !isStruck(red))],
      hideObjectPath: true,
    }),
    'A full frame set-up. Cue ball in the D as shown.',
    [
      'Thin the end red of the back row and come back down the table.',
      'It counts if the cue ball finishes in baulk and no red is left with an easy pot.',
      'Re-rack the reds when they have spread too far.',
    ],
    4,
    'Good break-offs',
  ),
  lesson(
    'safety',
    'Round the table, other side',
    contactDiagram(mirrored(threeCushions)),
    SETUP,
    ['The same shot as a mirror image. Notice which side feels weaker.', TO_BAULK, RESET],
    5,
    'Safe',
  ),
  lesson(
    'safety',
    'Safety exchange against yourself',
    contactDiagram(thinToBaulk),
    'Start from the position shown, then play both sides without resetting.',
    [
      'Before each shot choose where both balls should finish.',
      'One try is one shot. It counts if no easy pot is left for the other side.',
      'Reset to the start position if the red is potted or an easy pot is left.',
    ],
    6,
    'Safe shots',
  ),
];
