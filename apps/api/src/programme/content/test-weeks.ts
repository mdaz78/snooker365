/** The test at the end of each 13-week phase. */
import { layoutDiagram, straightPot } from '../diagrams.ts';
import { BREAK_STEP, breakDrill, breaksOver, countDrill, lineUp, stopShot } from '../drills.ts';
import type { TestWeek } from '../types.ts';
import { ESCAPES, LONG_POTTING, SAFETY, SIDE, SNOOKERS } from './match-skills/index.ts';

const straightPotGate = countDrill(
  'Straight pot gate',
  straightPot,
  'Blue on its spot, cue ball 50 cm behind, in line with the top left pocket.',
  ['Reset both balls every time.'],
  7,
);

const stopShotGate = countDrill(
  'Stop shot gate',
  stopShot,
  'Same positions as the straight pot.',
  ['Blue drops and cue ball stops within one ball width.'],
  7,
  'Good stop shots',
);

const colourClearances = countDrill(
  'Full colour clearances',
  layoutDiagram([], { cue: [1320, 3050] }),
  'All six colours on spots. Cue ball in the D area.',
  ['One try: pot yellow to black in order.', 'It counts only if you clear all six.'],
  3,
  'Clearances',
  [10, 10, 10],
);

const highBreak = (pass: number) =>
  breakDrill(
    'Gate high break',
    lineUp,
    'Full line-up.',
    [BREAK_STEP, 'Record your best break.'],
    pass,
  );

export const TEST_WEEKS: TestWeek[] = [
  {
    number: 13,
    title: 'Gate 1: Foundations test',
    breakTarget: 30,
    coachingPoints: [
      'Warm up the same way as any other session.',
      'Compare each score with your Week 1 baseline.',
      'If you miss a mark, repeat your weakest weeks.',
    ],
    matchTests: [LONG_POTTING[2]!, ESCAPES[1]!],
    tests: [
      { technique: 'straight', drill: straightPotGate },
      { technique: 'stun', drill: stopShotGate },
      { technique: 'lineup', drill: highBreak(30) },
    ],
  },
  {
    number: 26,
    title: 'Gate 2: Cue ball control test',
    breakTarget: 45,
    coachingPoints: [
      'Plan each clearance before the first ball.',
      'Record honestly.',
      'Repeat the weakest weeks if you miss.',
    ],
    matchTests: [SAFETY[4]!, SNOOKERS[3]!],
    tests: [
      { technique: 'colours', drill: colourClearances },
      { technique: 'lineup', drill: highBreak(45) },
    ],
  },
  {
    number: 39,
    title: 'Gate 3: Break building test',
    breakTarget: 65,
    coachingPoints: [
      'The breaks for the test are counted across all three sessions.',
      'Play your normal routine.',
      'Repeat the weakest weeks if you miss.',
    ],
    matchTests: [SIDE[5]!, ESCAPES[6]!],
    tests: [
      { technique: 'lineup', drill: breaksOver(30, 5) },
      { technique: 'lineup', drill: highBreak(65) },
    ],
  },
  {
    number: 52,
    title: 'Final test: Century week',
    breakTarget: 100,
    coachingPoints: [
      'The breaks for the test are counted across all three sessions.',
      'The century is the stretch target.',
      'Write down what to work on next year.',
    ],
    matchTests: [LONG_POTTING[10]!, SAFETY[10]!],
    tests: [
      { technique: 'lineup', drill: breaksOver(50, 3) },
      { technique: 'lineup', drill: highBreak(100) },
    ],
  },
];
