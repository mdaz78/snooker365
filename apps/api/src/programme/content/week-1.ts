/** Week 1 is written out in full: it teaches the stance and records a starting score. */
import type { Diagram, Score } from '@snooker365/shared';
import {
  camera,
  baulkLine,
  lineUp,
  shortStraightPot,
  stance,
  stopShot,
  straightPot,
  upAndDownSpots,
} from '../diagrams.ts';
import type { TechniqueId } from '../techniques.ts';
import type { PlannedDrill } from '../types.ts';

const count = (label: string, max: number): Score => ({ type: 'count', label, max });
const highBreak: Score = { type: 'break', label: 'Best break', max: 147, isRealBreak: true };
const yesNo = (label: string): Score => ({ type: 'yesNo', label, max: 1 });

const drill = (
  id: string,
  name: string,
  minutes: number,
  technique: TechniqueId,
  diagram: Diagram,
  rest: Pick<PlannedDrill, 'setup' | 'steps' | 'score' | 'pass'>,
): PlannedDrill => ({ id, name, minutes, technique, diagram, ...rest });

const walkIn = (minutes: number) =>
  drill('walk', 'Walk-in routine', minutes, 'walkin', stance, {
    setup: 'No balls needed. Pick a line to a pocket. (Left-handers: mirror the picture.)',
    steps: [
      'Stand behind the line and look along it.',
      'Step the right foot onto the line, left foot forward and out.',
      'Get down in one movement. Chin and chest touch the cue.',
      'Hold still for two seconds, stand up, repeat.',
    ],
    score: count('Good walk-ins', 30),
  });

const baulkCueing = () =>
  drill('baulk', 'Baulk line cueing', 5, 'lineCueing', baulkLine, {
    setup: 'No balls. Rest the cue over the baulk line.',
    steps: ['3 sets of 20 slow swings.', 'Keep the cue over the line. Grip relaxed, head still.'],
    score: count('Sets completed', 3),
  });

const breakBuilding = (name: string, minutes: number, extraStep: string) =>
  drill('break', name, minutes, 'lineup', lineUp, {
    setup:
      'Colours on their spots. 15 reds down the middle: 3 above the black, 5 between black and pink, 7 between pink and blue. Cue ball anywhere.',
    steps: ['Pot red, colour, red, colour. Re-spot colours; reds stay off.', extraStep],
    score: highBreak,
  });

export const WEEK_1 = {
  number: 1,
  title: 'Stance, alignment and baseline',
  sessions: [
    {
      id: 's1' as const,
      title: 'Learn and measure',
      summary: 'Stance and your baseline',
      drills: [
        walkIn(10),
        baulkCueing(),
        drill('blue', 'Straight pot baseline', 10, 'straight', straightPot, {
          setup:
            'Blue on its spot. Cue ball 50 cm behind it, in line with the top left pocket (black end).',
          steps: [
            '10 tries. Reset both balls every time.',
            'This is your starting score, so there is no pass mark.',
          ],
          score: count('Pots made', 10),
        }),
        drill('stop', 'Stop shot baseline', 10, 'stun', stopShot, {
          setup: 'Same positions as the straight pot.',
          steps: [
            '10 tries. Hit below centre.',
            'It counts if the blue drops and the cue ball stops within one ball width.',
          ],
          score: count('Good stop shots', 10),
        }),
        breakBuilding(
          'Break baseline',
          20,
          'Start again after a miss, up to 10 attempts. Record your best.',
        ),
      ],
    },
    {
      id: 's2' as const,
      title: 'Drill',
      summary: 'Straight cueing and potting',
      drills: [
        walkIn(5),
        baulkCueing(),
        drill('updown', 'Up and down the spots', 15, 'cueing', upAndDownSpots, {
          setup: 'Cue ball on the brown spot. No other balls.',
          steps: [
            'Strike dead centre at medium pace, over the spots, off the top cushion and back.',
            '30 tries. Count each time the ball comes back to hit your tip.',
          ],
          score: count('Hit the tip', 30),
        }),
        drill('short', 'Short straight pot', 25, 'straight', shortStraightPot, {
          setup:
            'Red 30 cm from the top left pocket. Cue ball 30 cm behind the red, all in one line.',
          steps: ['50 tries. Reset every time.', 'Watch the cue ball follow the same line.'],
          score: count('Pots made', 50),
        }),
        drill('film', 'Film and check', 5, 'stance', camera, {
          setup:
            'Set up the short straight pot again. Phone on a stand in front of you, facing along the cue, clear of the ball path.',
          steps: ['Film three pots.', 'Check that head and body stay still.'],
          score: yesNo('Did your head and body stay still?'),
        }),
      ],
    },
    {
      id: 's3' as const,
      title: 'Play and test',
      summary: 'Breaks, then the weekly test',
      drills: [
        drill('warm', 'Warm-up: up and down', 10, 'cueing', upAndDownSpots, {
          setup: 'Cue ball on the brown spot.',
          steps: ['20 relaxed tries. Count each return to your tip.'],
          score: count('Hit the tip', 20),
        }),
        breakBuilding('Break practice', 25, 'Take your time on each shot. Record your best break.'),
        drill('tUp', 'Test 1: up and down', 5, 'cueing', upAndDownSpots, {
          setup: 'Cue ball on the brown spot.',
          steps: ['10 tries only. Pass mark: 4.'],
          score: count('Hit the tip', 10),
          pass: { type: 'score', min: 4 },
        }),
        drill('tShort', 'Test 2: short straight pot', 10, 'straight', shortStraightPot, {
          setup: 'Red 30 cm from the pocket, cue ball 30 cm behind.',
          steps: ['10 tries only. Pass mark: 8.'],
          score: count('Pots made', 10),
          pass: { type: 'score', min: 8 },
        }),
        drill('tFilm', 'Test 3: stillness on film', 5, 'stance', camera, {
          setup: 'Set up the short straight pot. Phone in front of you, clear of the ball path.',
          steps: ['Film one pot. Pass if head and body stay still until the ball stops.'],
          score: yesNo('Pass?'),
          pass: { type: 'score', min: 1 },
        }),
      ],
    },
  ],
};
