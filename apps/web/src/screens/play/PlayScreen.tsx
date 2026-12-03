import {
  FORMAT_NAMES,
  firstName,
  type CompetitionSummary,
  type GameSummary,
  type Player,
  competitionPath,
  friendsPath,
  gamePath,
} from '@snooker365/shared';
import { useCallback, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { LoadState } from '../../components/LoadState.tsx';
import { GameList } from '../../components/play/GameList.tsx';
import { NewGameForm } from '../../components/play/NewGameForm.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { Button, buttonClass } from '../../components/ui/Button.tsx';
import { cx } from '../../components/ui/cx.ts';
import { Header } from '../../components/ui/Header.tsx';
import { Icon } from '../../components/ui/icons.tsx';
import { LinkRow, List } from '../../components/ui/List.tsx';
import { Sheet } from '../../components/ui/Sheet.tsx';
import { useApi, useLoad } from '@snooker365/client';

/** Where games start, and where live and recent games are. */
export function PlayScreen() {
  const api = useApi();
  const load = useCallback(
    () =>
      Promise.all([
        api.getMe(),
        api.listFriends(),
        api.listGames(),
        api.listCompetitions(),
        api.listGuests(),
      ]),
    [api],
  );
  const { data, failed, retry } = useLoad(load);
  const [starting, setStarting] = useState(false);

  return (
    <div className="flex flex-col pb-12">
      <Header />
      <h1 className="entrance headline mt-7 text-[2.5rem]">Play</h1>
      {!data ? (
        <LoadState failed={failed} onRetry={retry} />
      ) : (
        <>
          <LiveGames games={data[2].live} />
          {data[1].length === 0 && (
            <p className="entrance mt-6 text-mist" style={{ '--i': 1 } as CSSProperties}>
              Score a game with anyone: add players by name. Friends with the app can also watch
              live.
            </p>
          )}
          <Button
            variant="primary"
            className="entrance mt-5 w-full py-4 text-lg"
            style={{ '--i': 1 } as CSSProperties}
            onClick={() => setStarting(true)}
            aria-haspopup="dialog"
          >
            <Icon name="play" className="size-5 fill-current" />
            New game
          </Button>
          {data[1].length === 0 && (
            <Link to={friendsPath} className={buttonClass('quiet', 'mt-5 self-center')}>
              Invite a friend
            </Link>
          )}
          <Competitions competitions={data[3]} />
          <GameList title="Recent" games={data[2].recent} me={data[0].id} />
          <Friends friends={data[1]} />
          <Sheet open={starting} onClose={() => setStarting(false)} title="New game">
            <NewGameForm me={data[0]} friends={data[1]} guests={data[4]} />
          </Sheet>
        </>
      )}
    </div>
  );
}

function LiveGames({ games }: { games: GameSummary[] }) {
  if (games.length === 0) return null;
  return (
    <section aria-labelledby="live" className="mt-6 space-y-2">
      <h2 id="live" className="flex items-center gap-1.5 text-sm text-mist">
        <Icon name="live" className="size-4 text-red" />
        Live now
      </h2>
      {games.map((game) => (
        <Link
          key={game.id}
          to={gamePath(game.id)}
          aria-label={`${game.players[0].name} ${game.frameScores[0]}, ${game.players[1].name} ${game.frameScores[1]}, frames ${game.framesWon.join(' to ')}`}
          className="grid grid-cols-[1fr_auto_1fr] items-center bg-ice text-ink transition-transform active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span className="truncate px-3 py-3 font-semibold">
            {firstName(game.players[0].name)}{' '}
            <span className="headline text-xl">{game.frameScores[0]}</span>
          </span>
          <span className="bg-red px-2.5 py-3 text-center text-sm font-bold text-ice">
            {game.framesWon.join('–')}
          </span>
          <span className="truncate px-3 py-3 text-right font-semibold">
            <span className="headline text-xl">{game.frameScores[1]}</span>{' '}
            {firstName(game.players[1].name)}
          </span>
        </Link>
      ))}
    </section>
  );
}

function Friends({ friends }: { friends: Player[] }) {
  if (friends.length === 0) return null;
  return (
    <section className="mt-8">
      <List>
        <LinkRow to={friendsPath} icon="friends">
          <span className="flex items-center gap-3">
            Friends
            <span className="flex -space-x-1.5">
              {friends.slice(0, 4).map((friend) => (
                <Avatar
                  key={friend.id}
                  player={friend}
                  className="size-6 text-xs ring-2 ring-ink"
                />
              ))}
            </span>
          </span>
        </LinkRow>
      </List>
    </section>
  );
}

function Competitions({ competitions }: { competitions: CompetitionSummary[] }) {
  if (competitions.length === 0) return null;
  return (
    <section aria-labelledby="competitions" className="mt-8">
      <h2 id="competitions" className="text-sm text-mist">
        Tournaments and tallies
      </h2>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {competitions.map((competition) => (
          <li key={competition.id}>
            <Link
              to={competitionPath(competition.id)}
              className="flex min-h-14 items-center gap-3 py-3 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
            >
              <Icon
                name={competition.finished ? 'trophy' : 'live'}
                className={cx('size-5 shrink-0', competition.finished ? 'text-gold' : 'text-red')}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">
                  {FORMAT_NAMES[competition.format]}
                </span>
                <span className="block truncate text-sm text-mist">
                  {competition.players.map((p) => firstName(p.name)).join(', ')}
                </span>
              </span>
              <Icon name="next" className="size-4 text-mist" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
