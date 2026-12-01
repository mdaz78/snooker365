/** Long potting, from a medium straight pot to a pot that also brings the cue ball back. */
import { lessonsFor } from '../../drills.ts';
import { shotDiagram } from '../../diagrams.ts';
import type { Shot } from '../../table.ts';
import type { TechniqueId } from '../../techniques.ts';

const lesson = lessonsFor('longPotting');

function longPot(technique: TechniqueId, name: string, shot: Shot, tips: string[], pass: number) {
  const goal = shot.after
    ? 'It counts only if the pot drops and the cue ball finishes in the blue zone.'
    : 'It counts if the red drops.';
  return lesson(
    technique,
    name,
    shotDiagram(shot),
    `Place the red and cue ball as shown, about ${Math.round((shot.distance ?? 500) / 10)} cm from contact.`,
    [...tips, goal, 'Reset both balls after every try.'],
    pass,
    shot.after ? 'Potted and in zone' : 'Pots made',
  );
}

export const LONG_POTTING = [
  longPot(
    'long',
    'Straight, medium distance',
    { at: [600, 1200], pocket: 'TL', cut: 0, distance: 800 },
    ['Line up all three: cue ball, red and pocket.'],
    5,
  ),
  longPot(
    'long',
    'Straight, long distance',
    { at: [500, 1000], pocket: 'TL', cut: 0, distance: 1750 },
    ['Use the same tempo as on a short pot.'],
    4,
  ),
  longPot(
    'long',
    'Straight, the other corner',
    { at: [1200, 950], pocket: 'TR', cut: 0, distance: 1950 },
    ['Check that you stand to the line on this side too.'],
    4,
  ),
  longPot(
    'long',
    'Long pot, slight angle',
    { at: [450, 1000], pocket: 'TL', cut: 7, distance: 1700 },
    ['Find the contact point standing up, then keep your eyes on it.'],
    4,
  ),
  longPot(
    'long',
    'Long pot, three-quarter ball',
    { at: [450, 1000], pocket: 'TL', cut: 15, distance: 1650 },
    ['Aim the middle of the cue ball halfway between centre and edge of the red.'],
    3,
  ),
  longPot(
    'long',
    'Long pot, half-ball',
    { at: [450, 1000], pocket: 'TL', cut: 30, distance: 1600 },
    ['Aim the middle of the cue ball at the edge of the red.'],
    3,
  ),
  longPot(
    'stun',
    'Long stop shot',
    { at: [550, 1100], pocket: 'TL', cut: 0, distance: 1300, after: 'stun', zone: 150 },
    ['Strike lower than on a short stop shot.'],
    4,
  ),
  longPot(
    'screw',
    'Long pot with screw back',
    { at: [550, 1100], pocket: 'TL', cut: 0, distance: 1200, after: 'screw', run: 700 },
    ['Keep the cue level and accelerate through the ball.'],
    3,
  ),
  longPot(
    'follow',
    'Long pot with follow',
    { at: [650, 1300], pocket: 'TL', cut: 0, distance: 1300, after: 'follow', run: 550 },
    ['Do not follow so far that the cue ball goes in after the red.'],
    4,
  ),
  longPot(
    'stun',
    'Long red, hold for the black',
    { at: [560, 800], pocket: 'TL', cut: 25, distance: 1900, after: 'stun', run: 450, zone: 240 },
    ['Pot first. Let the stun path carry the cue ball towards the black.'],
    3,
  ),
  longPot(
    'screw',
    'Shot to nothing',
    {
      at: [350, 1350],
      pocket: 'TL',
      cut: 15,
      distance: 1600,
      after: 'screw',
      run: 2000,
      zone: 330,
    },
    ['Pot and bring the cue ball back to baulk, so a miss still leaves your opponent little.'],
    3,
  ),
];
