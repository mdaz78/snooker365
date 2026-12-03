/** Laying snookers: control the cue ball so that a colour hides the ball the opponent must hit. */
import { lessonsFor } from '../../drills.ts';
import { contactDiagram, hideDiagram, spotted } from '../../match-diagrams.ts';
import { SPOTS, type Contact, type SpotColour } from '../../table.ts';

const lesson = lessonsFor('snookers');
const SETUP = 'Colours on their spots. Place the other balls as shown.';
const HIDDEN =
  'It counts if, from where the cue ball stops, you cannot see either edge of the target ball.';
const RESET = 'Reset the balls after every try.';

function contactSnooker(
  name: string,
  shot: Contact,
  tip: string,
  pass: number,
  colourOn?: SpotColour,
) {
  const diagram = colourOn
    ? contactDiagram(shot, { object: colourOn, others: spotted(colourOn) })
    : contactDiagram(shot);
  return lesson('snooker', name, diagram, SETUP, [tip, HIDDEN, RESET], pass, 'Snookers laid');
}

export const SNOOKERS = [
  lesson(
    'rollup',
    'Roll up to the red',
    contactDiagram(
      {
        cue: [889, 2000],
        object: [650, 1500],
        thickness: 0.5,
        side: 'left',
        after: 'natural',
        cueRun: 60,
        objectRun: 80,
      },
      { others: [] },
    ),
    'Red and cue ball as shown. No other balls needed.',
    [
      'Roll the cue ball just far enough to reach the red.',
      'It counts if you hit the red and the balls finish within a hand span of each other.',
      RESET,
    ],
    5,
    'Close roll-ups',
  ),
  lesson(
    'rollup',
    'Stop behind the brown',
    hideDiagram([420, 2250], [875, 2981], [1094, 643], ['brown', SPOTS.brown]),
    'Brown on its spot, a red near the black end and the cue ball as shown.',
    [
      'Pace practice only, so no ball is hit: leave the cue ball behind the brown.',
      'It counts if you cannot see either edge of the red from where the cue ball stops.',
      RESET,
    ],
    4,
    'Hidden',
  ),
  contactSnooker(
    'Thin the red, hide behind the green',
    {
      cue: [630, 2250],
      object: [630, 830],
      thickness: 0.06,
      side: 'left',
      after: 'natural',
      cueRun: 3850,
      objectRun: 500,
    },
    'Thin the red and bring the cue ball back behind the green.',
    3,
  ),
  contactSnooker(
    'Stun behind the yellow',
    {
      cue: [1090, 1960],
      object: [920, 2340],
      thickness: 0.41,
      side: 'left',
      after: 'stun',
      cueRun: 650,
      objectRun: 1000,
    },
    'Stun the cue ball off the red so it stops behind the yellow.',
    3,
  ),
  contactSnooker(
    'Snooker on the yellow behind the brown',
    {
      cue: [1440, 2270],
      object: [1181, 2832],
      thickness: 0.47,
      side: 'right',
      after: 'natural',
      cueRun: 500,
      objectRun: 2200,
    },
    'The yellow is on. Send it away and leave the cue ball behind the brown.',
    3,
    'yellow',
  ),
  contactSnooker(
    'Snooker on the pink behind the black',
    {
      cue: [400, 1230],
      object: [889, 892],
      thickness: 0.42,
      side: 'left',
      after: 'natural',
      cueRun: 750,
      objectRun: 2550,
    },
    'The pink is on. Roll the cue ball on behind the black.',
    3,
    'pink',
  ),
  contactSnooker(
    'Hide behind the pink',
    {
      cue: [1240, 2190],
      object: [1200, 1450],
      thickness: 0.45,
      side: 'left',
      after: 'natural',
      cueRun: 700,
      objectRun: 1150,
    },
    'Judge the pace so the cue ball finishes close behind the pink.',
    3,
  ),
  contactSnooker(
    'Off a cushion into a snooker',
    {
      cue: [420, 2330],
      object: [770, 1140],
      thickness: 0.09,
      side: 'left',
      after: 'natural',
      cueRun: 4000,
      objectRun: 1350,
    },
    'Thin the red and use one cushion to come back behind the green.',
    3,
  ),
];
