/** Escaping snookers: one cushion with the mirror method, then two cushions and a gentle swerve. */
import { lessonsFor } from '../../drills.ts';
import { escapeDiagram, swerveDiagram, type PlacedBall } from '../../match-diagrams.ts';
import type { Cushion } from '../../table.ts';
import type { Point } from '@snooker365/shared';
import type { TechniqueId } from '../../techniques.ts';

const lesson = lessonsFor('escapes');
const SETUP = 'Place the red, the cue ball and the blocking colour as shown.';
const HIT = 'It counts if the cue ball hits the red before any other ball.';
const RESET = 'Reset all the balls after every try.';

function escape(
  technique: TechniqueId,
  name: string,
  [cue, target]: [Point, Point],
  cushions: Cushion[],
  blocker: PlacedBall,
  tip: string,
  pass: number,
) {
  const diagram = escapeDiagram(cue, target, cushions, [blocker]);
  return lesson(technique, name, diagram, SETUP, [tip, HIT, RESET], pass, 'Reds hit');
}

export const ESCAPES = [
  escape(
    'escape',
    'One cushion, short',
    [
      [600, 2150],
      [500, 1100],
    ],
    ['left'],
    ['blue', [550, 1625]],
    'The marked point is where the cue ball meets the cushion.',
    7,
  ),
  escape(
    'escape',
    'One cushion, longer',
    [
      [1150, 2900],
      [1300, 200],
    ],
    ['right'],
    ['pink', [1205, 1900]],
    'Walk behind the shot and picture the red beyond the cushion.',
    6,
  ),
  escape(
    'escape',
    'Off the end cushion',
    [
      [450, 1100],
      [1350, 1000],
    ],
    ['top'],
    ['black', [900, 1050]],
    'The same mirror method works on the end cushion.',
    6,
  ),
  escape(
    'escape',
    'Baulk to a red near the black',
    [
      [700, 2950],
      [1300, 450],
    ],
    ['left'],
    ['blue', [980, 1784]],
    'Longer distance: stand further back to judge the mirror image.',
    4,
  ),
  escape(
    'escape',
    'Escape softly and leave little',
    [
      [1300, 1700],
      [1200, 600],
    ],
    ['right'],
    ['black', [1250, 1150]],
    'Use only enough pace to reach the red, so the balls finish close together.',
    5,
  ),
  escape(
    'escape2',
    'Two cushions, side then end',
    [
      [900, 2000],
      [1200, 500],
    ],
    ['left', 'top'],
    ['pink', [1050, 1250]],
    'Aim at the first marked point and check that you meet the second.',
    4,
  ),
  escape(
    'escape2',
    'Two cushions across the table',
    [
      [700, 2700],
      [900, 700],
    ],
    ['right', 'left'],
    ['blue', [790, 1800]],
    'Pace matters: too hard and the second angle changes.',
    3,
  ),
  escape(
    'escape2',
    'Two cushions from baulk',
    [
      [1200, 2900],
      [1400, 450],
    ],
    ['left', 'top'],
    ['pink', [1300, 1700]],
    'Learn the first cushion point, then adjust it by small amounts.',
    3,
  ),
  lesson(
    'swerve',
    'Gentle swerve around a ball',
    swerveDiagram([889, 2600], [889, 1600], [500, 2300], [['blue', [889, 2250]]]),
    SETUP,
    ['Aim past the left of the colour and let the ball curve back.', HIT, RESET],
    3,
    'Reds hit',
  ),
];
