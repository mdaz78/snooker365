import {
  FORMAT_NAMES,
  QUALIFIERS_PER_GROUP,
  firstName,
  viewCompetition,
  type Competition,
  type CompetitionDetail,
  type CompetitionView,
  type Fixture,
  type GameSummary,
  type Player,
  type Standing,
} from '@snooker365/shared';
import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { LoadState } from '../../components/LoadState.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { cx } from '../../components/ui/cx.ts';
import { Icon } from '../../components/ui/icons.tsx';
import { Sheet } from '../../components/ui/Sheet.tsx';
import { gamePath, playPath } from '../../paths.ts';
import { useApi } from '../../state/api.tsx';
import { useAuth } from '../../state/auth.tsx';

/** How often an open table checks for results from other phones. */
export const REFRESH_MS = 5000;

/** Keeps a competition up to date while it is on screen. */
function useCompetition(id: string) {
  const api = useApi();
  const [detail, setDetail] = useState<CompetitionDetail>();
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    () =>
      api.getCompetition(id).then(
        (next) => {
          setDetail(next);
          setFailed(false);
        },
        () => setFailed(true),
      ),
    [api, id],
  );

  useEffect(() => {
    void load();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  return { detail, failed: failed && !detail, retry: () => void load() };
}

/** A tournament or evening tally: the champion, the table, the matches and the bracket. */
export function CompetitionScreen() {
  const { id = '' } = useParams();
  const { detail, failed, retry } = useCompetition(id);
  const me = useAuth().useSession().data?.user.id ?? '';

  if (!detail) {
    return (
      <div className="flex flex-col">
        <BackHeader to={playPath} backLabel="Back to Play" />
        <LoadState failed={failed} onRetry={retry} />
      </div>
    );
  }
  return <CompetitionBody detail={detail} me={me} />;
}

function CompetitionBody({ detail, me }: { detail: CompetitionDetail; me: string }) {
  const { competition, games } = detail;
  const view = viewCompetition(competition, games);
  const names = new Map(competition.players.map((p) => [p.id, p]));
  const canRun = competition.ownerId === me || names.has(me);
  const live = new Set(games.filter((g) => g.winner === null).map((g) => g.id));
  const context: Context = { competition, names, canRun, live };

  return (
    <div className="flex flex-col pb-12">
      <BackHeader to={playPath} backLabel="Back to Play">
        <span className="block text-center leading-tight">
          <span className="block font-semibold text-ice">{FORMAT_NAMES[competition.format]}</span>
          <span className="block text-sm text-mist">
            {competition.format === 'tally'
              ? `${competition.players.length} players`
              : competition.bestOf === 1
                ? 'Single frames'
                : `Best of ${competition.bestOf}`}
          </span>
        </span>
      </BackHeader>

      {view.champion && <Champion player={names.get(view.champion)} />}

      {competition.format === 'tally' ? (
        <Tally context={context} view={view} games={games} />
      ) : (
        <>
          {view.tables.map((table, i) => (
            <section
              key={table.group ?? 'league'}
              className="entrance mt-6"
              style={{ '--i': i } as CSSProperties}
            >
              <Table
                title={table.group ? `Group ${table.group}` : 'Table'}
                standings={table.standings}
                names={names}
                through={competition.format === 'groups' ? QUALIFIERS_PER_GROUP : 1}
              />
              <Rounds
                fixtures={view.fixtures.filter(
                  (f) => f.stage === 'league' && f.group === table.group,
                )}
                members={table.standings.map((row) => row.playerId)}
                context={context}
              />
            </section>
          ))}
          {view.bracket.length > 0 && (
            <Bracket
              rounds={view.bracket}
              context={context}
              heading={competition.format === 'groups'}
            />
          )}
        </>
      )}
    </div>
  );
}

interface Context {
  competition: Competition;
  names: Map<string, Player>;
  canRun: boolean;
  live: Set<string>;
}

function Champion({ player }: { player: Player | undefined }) {
  if (!player) return null;
  return (
    <section className="entrance mt-6 flex items-center gap-4 bg-gold p-4 text-ink" role="status">
      <Icon name="trophy" className="size-9" />
      <span>
        <span className="block text-sm font-semibold">Champion</span>
        <span className="headline block text-3xl">{player.name}</span>
      </span>
    </section>
  );
}

function Table({
  title,
  standings,
  names,
  through,
}: {
  title: string;
  standings: Standing[];
  names: Map<string, Player>;
  /** How many places at the top go through, marked in gold. */
  through: number;
}) {
  return (
    <table className="w-full text-left tabular-nums">
      <caption className="pb-2 text-left text-sm text-mist">{title}</caption>
      <thead className="text-xs text-mist">
        <tr>
          <th scope="col" className="w-8 py-1 font-normal">
            <span className="sr-only">Place</span>
          </th>
          <th scope="col" className="py-1 font-normal">
            Player
          </th>
          <th scope="col" className="w-10 py-1 text-right font-normal">
            <abbr title="Played">P</abbr>
          </th>
          <th scope="col" className="w-10 py-1 text-right font-normal">
            <abbr title="Won">W</abbr>
          </th>
          <th scope="col" className="w-14 py-1 text-right font-normal">
            <abbr title="Frame difference">+/−</abbr>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line border-y border-line">
        {standings.map((row, i) => {
          const difference = row.framesFor - row.framesAgainst;
          return (
            <tr key={row.playerId} className={cx(i < through && row.played > 0 && 'text-gold')}>
              <td className="py-2.5 text-sm">{i + 1}</td>
              <th scope="row" className="truncate py-2.5 font-semibold">
                {names.get(row.playerId)?.name ?? 'Unknown'}
              </th>
              <td className="py-2.5 text-right">{row.played}</td>
              <td className="headline py-2.5 text-right text-lg">{row.won}</td>
              <td className="py-2.5 text-right">
                {difference > 0 ? `+${difference}` : difference < 0 ? `−${-difference}` : '0'}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Rounds({
  fixtures,
  members,
  context,
}: {
  fixtures: Fixture[];
  /** Everyone in this league, to say who sits out a round. */
  members: string[];
  context: Context;
}) {
  const rounds = [...new Set(fixtures.map((f) => f.round))];
  const sittingOut: Record<number, string[]> = Object.fromEntries(
    rounds.map((round) => {
      const playing = fixtures.filter((f) => f.round === round).flatMap((f) => f.players);
      return [round, members.filter((id) => !playing.includes(id))];
    }),
  );
  return (
    <div className="mt-5 space-y-5">
      {rounds.map((round) => (
        <div key={round}>
          <h3 className="flex justify-between text-sm text-mist">
            Round {round}
            {sittingOut[round]?.length ? (
              <span>
                {sittingOut[round]
                  .map((id) => firstName(context.names.get(id)?.name ?? ''))
                  .join(', ')}{' '}
                sits out
              </span>
            ) : null}
          </h3>
          <ul className="mt-2 space-y-2">
            {fixtures
              .filter((f) => f.round === round)
              .map((fixture) => (
                <FixtureRow key={fixture.key} fixture={fixture} context={context} />
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Knockout rounds are named from the final backwards. */
export function roundName(round: number, rounds: number) {
  const fromEnd = rounds - round;
  return fromEnd === 0
    ? 'Final'
    : fromEnd === 1
      ? 'Semi-finals'
      : fromEnd === 2
        ? 'Quarter-finals'
        : `Round ${round}`;
}

function Bracket({
  rounds,
  context,
  heading,
}: {
  rounds: Fixture[][];
  context: Context;
  /** After groups, say where the knockout starts; alone, the title already says it. */
  heading: boolean;
}) {
  return (
    <section aria-label="Knockout" className={heading ? 'mt-8' : 'entrance mt-6'}>
      {heading && (
        <h2 className="mb-3 flex items-center gap-1.5 text-sm text-mist">
          <Icon name="trophy" className="size-4" />
          Knockout
        </h2>
      )}
      <div className="space-y-5">
        {rounds.map((fixtures, i) => (
          <div key={i}>
            <h3 className="text-sm font-semibold">{roundName(i + 1, rounds.length)}</h3>
            <ul className="mt-2 space-y-2">
              {fixtures.map((fixture) => (
                <FixtureRow key={fixture.key} fixture={fixture} context={context} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function FixtureRow({ fixture, context }: { fixture: Fixture; context: Context }) {
  const api = useApi();
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const { names, competition } = context;
  const name = (id: string | null) =>
    id ? firstName(names.get(id)?.name ?? 'Unknown') : 'To be decided';
  const [a, b] = fixture.players;
  const ready = !fixture.gameId && !fixture.bye && a && b && !fixture.winner;
  const isLive = fixture.gameId !== null && context.live.has(fixture.gameId);

  async function start() {
    setStarting(true);
    setError('');
    try {
      const game = await api.startFixture(competition.id, fixture.key);
      void navigate(gamePath(game.id));
    } catch {
      setError('Could not start. It may have just started on another phone.');
      setStarting(false);
    }
  }

  const side = (id: string | null) => (
    <span
      className={cx(
        'truncate',
        !id && 'text-mist',
        fixture.winner && (fixture.winner === id ? 'font-semibold text-gold' : 'text-mist'),
      )}
    >
      {name(id)}
    </span>
  );

  const middle = fixture.bye ? (
    <span className="text-xs text-mist">bye</span>
  ) : fixture.framesWon ? (
    <span className="headline text-lg">{fixture.framesWon.join('–')}</span>
  ) : (
    <span className="text-sm text-mist">v</span>
  );

  const row = (
    <>
      {side(a)}
      <span className="flex justify-center">{middle}</span>
      <span className="flex justify-end">{side(fixture.bye ? null : b)}</span>
    </>
  );
  const grid = 'grid min-h-12 grid-cols-[1fr_auto_1fr] items-center gap-3 bg-panel px-3';

  return (
    <li>
      {fixture.gameId ? (
        <Link
          to={gamePath(fixture.gameId)}
          aria-label={`${name(a)} ${fixture.framesWon?.[0] ?? 0}, ${name(b)} ${fixture.framesWon?.[1] ?? 0}${isLive ? ', live' : ''}`}
          className={cx(
            grid,
            'relative focus-visible:outline-2 focus-visible:outline-gold',
            isLive && 'ring-1 ring-red',
          )}
        >
          {row}
          {isLive && (
            <span className="absolute -top-2 right-2 flex items-center gap-1 bg-red px-1.5 text-[0.65rem] font-bold">
              <Icon name="live" className="size-3" />
              Live
            </span>
          )}
        </Link>
      ) : ready && context.canRun ? (
        <button
          type="button"
          disabled={starting}
          onClick={() => void start()}
          aria-label={`Play ${name(a)} against ${name(b)}`}
          className={cx(
            grid,
            'w-full text-left ring-1 ring-gold/60 focus-visible:outline-2 focus-visible:outline-gold',
          )}
        >
          {side(a)}
          <span className="flex size-8 items-center justify-center bg-red">
            <Icon name="play" className="size-4 fill-current" />
          </span>
          <span className="flex justify-end">{side(b)}</span>
        </button>
      ) : (
        <div className={grid}>{row}</div>
      )}
      {error && (
        <p className="mt-1 text-sm text-red" role="alert">
          {error}
        </p>
      )}
    </li>
  );
}

function Tally({
  context,
  view,
  games,
}: {
  context: Context;
  view: CompetitionView;
  games: GameSummary[];
}) {
  const [picking, setPicking] = useState(false);
  const standings = view.tables[0]?.standings ?? [];
  // Gold only for someone actually ahead on frames won.
  const leading = standings.length > 0 && standings[0]!.won > (standings[1]?.won ?? 0);
  const frames = view.fixtures
    .map((f) => games.find((g) => g.id === f.gameId))
    .filter((g): g is GameSummary => g !== undefined)
    .reverse();

  return (
    <>
      {context.canRun && (
        <Button
          variant="primary"
          className="entrance mt-6 w-full py-4 text-lg"
          onClick={() => setPicking(true)}
          aria-haspopup="dialog"
        >
          <Icon name="play" className="size-5 fill-current" />
          New frame
        </Button>
      )}
      <section className="entrance mt-6" style={{ '--i': 1 } as CSSProperties}>
        <Table
          title="Tonight"
          standings={standings}
          names={context.names}
          through={leading ? 1 : 0}
        />
      </section>
      {frames.length > 0 && (
        <section aria-labelledby="frames" className="mt-8">
          <h2 id="frames" className="text-sm text-mist">
            Frames
          </h2>
          <ul className="mt-2 space-y-2">
            {frames.map((game) => (
              <li key={game.id}>
                <Link
                  to={gamePath(game.id)}
                  className={cx(
                    'grid min-h-12 grid-cols-[1fr_auto_1fr] items-center gap-3 bg-panel px-3 focus-visible:outline-2 focus-visible:outline-gold',
                    game.winner === null && 'ring-1 ring-red',
                  )}
                >
                  {game.players.map((player, side) => (
                    <span
                      key={player.id}
                      className={cx(
                        'truncate',
                        side === 1 && 'order-3 text-right',
                        game.winner === side && 'font-semibold text-gold',
                      )}
                    >
                      {firstName(player.name)}
                    </span>
                  ))}
                  <span className="headline order-2 text-lg">
                    {game.winner === null ? (
                      <span className="flex items-center gap-1 text-sm text-red">
                        <Icon name="live" className="size-3.5" />
                        Live
                      </span>
                    ) : (
                      game.frameScores.join('–')
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Sheet open={picking} onClose={() => setPicking(false)} title="New frame">
        <PickTwo context={context} />
      </Sheet>
    </>
  );
}

/** Picks who plays the next frame of a tally. The first picked breaks. */
function PickTwo({ context }: { context: Context }) {
  const api = useApi();
  const navigate = useNavigate();
  const [picked, setPicked] = useState<string[]>([]);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const players = context.competition.players;

  const toggle = (id: string) =>
    setPicked((current) =>
      current.includes(id)
        ? current.filter((p) => p !== id)
        : current.length < 2
          ? [...current, id]
          : current,
    );

  async function start() {
    setStarting(true);
    setError('');
    try {
      const game = await api.startTallyFrame(context.competition.id, [picked[0]!, picked[1]!]);
      void navigate(gamePath(game.id));
    } catch {
      setError('Could not start the frame. Check your connection.');
      setStarting(false);
    }
  }

  return (
    <div>
      <h3 className="text-sm text-mist">Who's playing?</h3>
      <ul className="mt-2 grid grid-cols-4 gap-2">
        {players.map((player) => {
          const on = picked.includes(player.id);
          return (
            <li key={player.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(player.id)}
                className="flex w-full flex-col items-center gap-1.5 py-1 focus-visible:outline-2 focus-visible:outline-gold"
              >
                <span className="relative">
                  <Avatar
                    player={player}
                    className={cx('size-14 text-xl transition-opacity', !on && 'opacity-40')}
                  />
                  {on && (
                    <span className="absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center bg-red text-xs font-bold">
                      <Icon name="tick" className="size-3.5" />
                    </span>
                  )}
                </span>
                <span className={cx('w-full truncate text-xs', !on && 'text-mist')}>
                  {firstName(player.name)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {picked.length === 2 && (
        <p className="mt-6 text-sm" role="status">
          {firstName(players.find((p) => p.id === picked[0])?.name ?? '')} to break.
        </p>
      )}
      {error && (
        <p className="mt-3 text-sm text-red" role="alert">
          {error}
        </p>
      )}
      <Button
        variant="primary"
        className="mt-6 w-full text-lg"
        disabled={picked.length !== 2 || starting}
        onClick={() => void start()}
      >
        <Icon name="play" className="size-5 fill-current" />
        Start frame
      </Button>
    </div>
  );
}
