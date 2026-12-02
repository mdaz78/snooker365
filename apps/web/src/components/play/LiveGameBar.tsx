import { firstName, type GameSummary } from '@snooker365/shared';
import { useCallback } from 'react';
import { Link, useLocation } from 'react-router';
import { gamePath } from '../../paths.ts';
import { useApi } from '../../state/api.tsx';
import { useAuth } from '../../state/auth.tsx';
import { useLoad } from '../../state/use-load.ts';
import { Icon } from '../ui/icons.tsx';

/**
 * A strip at the bottom of every other screen while you are in or scoring a live game, so
 * leaving the scoreboard never loses it.
 */
export function LiveGameBar() {
  const api = useApi();
  const { pathname } = useLocation();
  const me = useAuth().useSession().data?.user.id;
  const onGame = pathname.startsWith('/play/games/');
  // Checked again on every change of screen; not needed on the scoreboard itself.
  const load = useCallback(
    () => (pathname.startsWith('/play/games/') ? Promise.resolve(null) : api.listGames()),
    [api, pathname],
  );
  const { data } = useLoad(load);
  const game = data?.live.find((g: GameSummary) => g.players.some((p) => p.id === me));
  if (onGame || !game) return null;

  return (
    <>
      {/* Keeps the end of the screen above the bar. */}
      <div className="h-14" aria-hidden="true" />
      <Link
        to={gamePath(game.id)}
        className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-[440px] animate-show items-center gap-3 bg-red px-4 py-3 font-semibold text-ice shadow-[0_-8px_24px_rgb(0_0_0/.35)] focus-visible:outline-2 focus-visible:outline-gold"
      >
        <Icon name="live" className="size-5" />
        <span className="min-w-0 flex-1 truncate">
          {firstName(game.players[0].name)} {game.frameScores[0]}, {firstName(game.players[1].name)}{' '}
          {game.frameScores[1]}
        </span>
        <span className="text-sm">Back to the game</span>
        <Icon name="next" className="size-4" />
      </Link>
    </>
  );
}
