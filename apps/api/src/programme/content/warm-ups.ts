import { countDrill, shortStraightPot, stopShot, upAndDown } from '../drills.ts';
import type { CountDrillSpec } from '../types.ts';
import type { TechniqueId } from '../techniques.ts';

/** Every session opens with one of these, rotating by week number. */
export const WARM_UPS: { technique: TechniqueId; drill: CountDrillSpec }[] = [
  { technique: 'cueing', drill: upAndDown(4) },
  {
    technique: 'straight',
    drill: countDrill(
      'Short straight pot',
      shortStraightPot,
      'Red 30 cm from the top left pocket, cue ball 30 cm behind.',
      ['Smooth cueing, full routine.'],
      8,
    ),
  },
  {
    technique: 'stun',
    drill: countDrill(
      'Stop shot',
      stopShot,
      'Blue on its spot, cue ball 50 cm behind, in line with the top left pocket.',
      ['Stop the cue ball where it meets the blue.'],
      6,
      'Good stop shots',
    ),
  },
];
