/** Which match skill each teaching week works on, and the next step on that skill's ladder. */
import type { Lesson, MatchSkill } from '../../types.ts';
import { ESCAPES } from './escapes.ts';
import { LONG_POTTING } from './long-potting.ts';
import { SAFETY } from './safety.ts';
import { SIDE } from './side.ts';
import { SNOOKERS } from './snookers.ts';

export { ESCAPES, LONG_POTTING, SAFETY, SIDE, SNOOKERS };

export const LADDERS: Record<MatchSkill, Lesson[]> = {
  longPotting: LONG_POTTING,
  side: SIDE,
  safety: SAFETY,
  snookers: SNOOKERS,
  escapes: ESCAPES,
};

const L = 'longPotting';
const S = 'side';
const F = 'safety';
const N = 'snookers';
const E = 'escapes';

/** The teaching weeks of each phase, in order. Side starts once cue ball control does. */
export const ROTATION: MatchSkill[][] = [
  [L, F, E, N, L, F, E, L, F, N, E],
  [L, S, F, E, N, L, S, F, E, L, N, S],
  [L, F, S, E, N, F, S, L, E, N, F, S],
  [L, F, S, E, N, L, F, E, S, L, N, F],
];

/** One lesson for each teaching week, taking each skill's lessons in ladder order. */
export function scheduleLessons(): Lesson[] {
  const taken: Partial<Record<MatchSkill, number>> = {};
  return ROTATION.flat().map((skill) => {
    const step = taken[skill] ?? 0;
    taken[skill] = step + 1;
    return LADDERS[skill][step]!;
  });
}
