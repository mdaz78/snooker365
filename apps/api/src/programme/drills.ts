/** Short constructors that keep the weekly content readable. */
import type { Diagram, Point } from '@snooker365/shared';
import {
  baulkLine,
  layoutDiagram,
  lineUp,
  shotDiagram,
  shortStraightPot,
  stopShot,
  upAndDownSpots,
} from './diagrams.ts';
import type { Shot } from './table.ts';
import type { TechniqueId } from './techniques.ts';
import type {
  BreakDrillSpec,
  CountDrillSpec,
  Lesson,
  MatchSkill,
  TallyDrillSpec,
  Tries,
} from './types.ts';

export { baulkLine, lineUp, shortStraightPot, stopShot, upAndDownSpots };

export const POT_STEP = 'Pot the ball. Reset both balls after every try.';
export const ZONE_STEP =
  'It counts only if the pot drops and the cue ball finishes in the blue zone.';
export const BREAK_STEP = 'Pot red, colour, red, colour. Re-spot colours; reds stay off.';

export const countDrill = (
  name: string,
  diagram: Diagram,
  setup: string,
  steps: string[],
  pass: number,
  scoreLabel = 'Pots made',
  tries: Tries = [20, 30, 10],
): CountDrillSpec => ({ kind: 'count', name, diagram, setup, steps, pass, scoreLabel, tries });

export const breakDrill = (
  name: string,
  diagram: Diagram,
  setup: string,
  steps: string[],
  pass: number,
  options: { startsAt?: number } = {},
): BreakDrillSpec => ({ kind: 'break', name, diagram, setup, steps, pass, ...options });

/** The words of a tally of breaks that reach `threshold`. */
export const breaksOverWording = (threshold: number) => ({
  name: `Breaks of ${threshold} or more`,
  steps: [BREAK_STEP, `Count every break of ${threshold}+ in this block.`],
  scoreLabel: `Breaks of ${threshold}+`,
});

/** Counts how many breaks reach `threshold` across the week. */
export const breaksOver = (threshold: number, pass: number): TallyDrillSpec => ({
  kind: 'tally',
  ...breaksOverWording(threshold),
  threshold,
  diagram: lineUp,
  setup: 'Full line-up.',
  pass,
  max: 20,
});

export function shotDrill(
  name: string,
  shot: Shot,
  steps: string[],
  pass: number,
  scoreLabel = shot.after ? 'Potted and in zone' : 'Pots made',
): CountDrillSpec {
  const setup = `Place the ${shot.ball ?? 'red'} and cue ball as shown. Cue ball about ${Math.round((shot.distance ?? 500) / 10)} cm from contact.`;
  return {
    ...countDrill(name, shotDiagram(shot), setup, steps, pass, scoreLabel),
    ...(shot.after && { after: shot.after }),
  };
}

/** Match-skill drills are short, so they always have ten tries. */
const LESSON_TRIES: Tries = [10, 10, 10];

/** Builds the lessons of one match skill. */
export const lessonsFor =
  (skill: MatchSkill) =>
  (
    technique: TechniqueId,
    name: string,
    diagram: Diagram,
    setup: string,
    steps: string[],
    pass: number,
    scoreLabel: string,
  ): Lesson => ({
    skill,
    technique,
    drill: countDrill(name, diagram, setup, steps, pass, scoreLabel, LESSON_TRIES),
  });

export const upAndDown = (pass: number) =>
  countDrill(
    'Up and down the spots',
    upAndDownSpots,
    'Cue ball on the brown spot. No other balls.',
    ['Strike dead centre, up the table and back.', 'It counts when the ball returns to your tip.'],
    pass,
    'Hit the tip',
  );

export const clearColours = (pass: number) =>
  breakDrill(
    'Clear the colours',
    layoutDiagram([], { cue: [1320, 3050] }),
    'All six colours on their spots. Cue ball in the D area.',
    [
      'Pot yellow to black in order. Do not re-spot.',
      'Add the values you pot. A full clearance is 27.',
    ],
    pass,
  );

export const redsDrill = (name: string, reds: Point[], pass: number, extraStep: string) =>
  breakDrill(
    name,
    layoutDiagram(reds, { cue: [1450, 1950] }),
    'Reds as shown, colours on their spots. Cue ball where shown.',
    [BREAK_STEP, extraStep],
    pass,
  );
