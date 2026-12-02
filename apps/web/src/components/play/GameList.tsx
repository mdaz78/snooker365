import { firstName, type GameSummary } from '@snooker365/shared';
import { Link } from 'react-router';
import { gamePath } from '../../paths.ts';
import { cx } from '../ui/cx.ts';

/** Finished games, each leading to its scoreboard, told from `me`'s side. */
export function GameList({
  title,
  games,
  me,
}: {
  title: string;
  games: GameSummary[];
  me: string;
}) {
  if (games.length === 0) return null;
  return (
    <section aria-label={title} className="mt-8">
      <h2 className="text-sm text-mist">{title}</h2>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {games.map((game) => {
          const mySide = game.players.findIndex((p) => p.id === me);
          const won = game.winner !== null && game.winner === mySide;
          const opponent = mySide >= 0 ? game.players[mySide === 0 ? 1 : 0] : null;
          const title =
            game.winner === null
              ? 'Unfinished'
              : opponent
                ? `${won ? 'Won against' : 'Lost to'} ${firstName(opponent.name)}`
                : `${firstName(game.players[game.winner].name)} won`;
          const score = game.bestOf === 1 ? game.frameScores.join('–') : game.framesWon.join('–');
          return (
            <li key={game.id}>
              <Link
                to={gamePath(game.id)}
                className="flex min-h-14 items-center gap-3 py-3 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
              >
                <span
                  aria-hidden="true"
                  className={cx('h-8 w-1 shrink-0', won ? 'bg-gold' : 'bg-line')}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{title}</span>
                  <span className="block text-sm text-mist">
                    {game.bestOf === 1 ? 'Single frame' : `Best of ${game.bestOf}`}
                  </span>
                </span>
                <span className="headline text-xl">{score}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
