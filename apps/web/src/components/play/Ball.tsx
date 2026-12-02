import type { Ball as BallName } from '@snooker365/shared';
import { cx } from '../ui/cx.ts';

export const BALL_COLOURS: Record<BallName, string> = {
  red: '#c8102e',
  yellow: '#e9c33b',
  green: '#2f8f4e',
  brown: '#7a4a26',
  blue: '#1f5fb8',
  pink: '#e58ba8',
  black: '#111827',
};

/** A snooker ball, lit from the top left. */
export function Ball({ ball, className = 'size-14' }: { ball: BallName; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx('block rounded-full shadow-[inset_-4px_-6px_10px_rgb(0_0_0/.35)]', className)}
      style={{
        background: `radial-gradient(circle at 32% 28%, rgb(255 255 255 / .75) 0 7%, transparent 20%), ${BALL_COLOURS[ball]}`,
      }}
    />
  );
}
