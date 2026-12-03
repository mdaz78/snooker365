import type { HowTo } from './programme.ts';

/** Where the tip meets the cue ball, in words, as the player sees it. */
export function describeStrike({ height, side, eitherSide }: NonNullable<HowTo['strike']>): string {
  if (eitherSide) return 'Left or right of centre';
  if (side !== 0) {
    const across = side > 0 ? 'Right of centre' : 'Left of centre';
    return height < -0.1 ? `${across}, below` : across;
  }
  if (height > 0.1) return 'Above centre';
  if (height < -0.38) return 'Low';
  if (height < -0.2) return 'Below centre';
  return height < 0 ? 'Just below centre' : 'Centre';
}
