import { initialOf, type Player } from '@snooker365/shared';
import { cx } from './cx.ts';

/** A player's picture, or their initial on gold. */
export function Avatar({ player, className = 'size-10' }: { player: Player; className?: string }) {
  return player.image ? (
    <img
      src={player.image}
      alt=""
      referrerPolicy="no-referrer"
      className={cx('shrink-0 object-cover', className)}
    />
  ) : (
    <span
      aria-hidden="true"
      className={cx('grid shrink-0 place-items-center bg-gold font-extrabold text-ink', className)}
    >
      {initialOf(player.name)}
    </span>
  );
}
