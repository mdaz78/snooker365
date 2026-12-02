import { firstName, type FrameState, type Pair, type Player } from '@snooker365/shared';
import type { CSSProperties } from 'react';
import { cx } from '../ui/cx.ts';

/**
 * The two players and their scores on a light strip, with frames won in red between them, and a
 * gold bar under whoever is at the table.
 */
export function Scoreboard({
  players,
  frame,
  framesWon,
}: {
  players: Pair<Player>;
  frame: FrameState;
  framesWon: Pair<number>;
}) {
  const live = frame.winner === null;
  return (
    <section aria-label="Score" className="entrance" style={{ '--i': 0 } as CSSProperties}>
      <div className="grid grid-cols-[1fr_auto_1fr] bg-ice text-ink">
        {([0, 1] as const).map((side) => (
          <div
            key={side}
            className={cx('min-w-0 px-4 pt-3 pb-4', side === 1 && 'order-3 text-right')}
          >
            <div className="truncate text-sm font-semibold">
              {firstName(players[side].name)}
              {live && frame.striker === side && <span className="sr-only">, at the table</span>}
            </div>
            {/* A new key on each change replays the bump. */}
            <div
              key={frame.scores[side]}
              className="headline mt-1 animate-bump text-[4.25rem]"
              aria-label={`${players[side].name}: ${frame.scores[side]}`}
            >
              {frame.scores[side]}
            </div>
          </div>
        ))}
        <div className="order-2 grid place-items-center bg-red px-3 text-ice">
          <div className="text-center">
            <div className="headline text-2xl" aria-label={`Frames ${framesWon.join(' to ')}`}>
              {framesWon[0]}–{framesWon[1]}
            </div>
            <div className="mt-0.5 text-[11px] opacity-80" aria-hidden="true">
              frames
            </div>
          </div>
        </div>
      </div>
      <div className="relative h-1 bg-panel" aria-hidden="true">
        {live && (
          <span
            className="absolute inset-y-0 w-[42%] bg-gold transition-[left] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
            style={{ left: frame.striker === 0 ? '0%' : '58%' }}
          />
        )}
      </div>
    </section>
  );
}
