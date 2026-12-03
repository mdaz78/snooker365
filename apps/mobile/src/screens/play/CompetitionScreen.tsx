import { useApi, useAuth, useCompetition } from '@snooker365/client';
import {
  FORMAT_NAMES,
  QUALIFIERS_PER_GROUP,
  firstName,
  gamePath,
  playPath,
  roundName,
  viewCompetition,
  type Competition,
  type CompetitionDetail,
  type CompetitionView,
  type Fixture,
  type GameSummary,
  type Player,
  type Standing,
} from '@snooker365/shared';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { PlayerPicker } from '../../components/play/PlayerPicker.tsx';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { cn } from '../../components/ui/cn.ts';
import { colours } from '../../components/ui/colours.ts';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { Icon } from '../../components/ui/Icon.tsx';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Sheet } from '../../components/ui/Sheet.tsx';
import { Text } from '../../components/ui/Text.tsx';

/** A tournament or evening tally: the champion, the table, the matches and the bracket. */
export function CompetitionScreen({ id }: { id: string }) {
  const { detail, failed, retry } = useCompetition(id);
  const me = useAuth().useSession().data?.user.id ?? '';

  if (!detail) {
    return (
      <Screen>
        <BackHeader href={playPath} label="Back to Play" />
        <LoadState failed={failed} onRetry={retry} />
      </Screen>
    );
  }
  return <CompetitionBody detail={detail} me={me} />;
}

interface Context {
  competition: Competition;
  names: Map<string, Player>;
  canRun: boolean;
  live: Set<string>;
}

function CompetitionBody({ detail, me }: { detail: CompetitionDetail; me: string }) {
  const { competition, games } = detail;
  const view = viewCompetition(competition, games);
  const names = new Map(competition.players.map((p) => [p.id, p]));
  const canRun = competition.ownerId === me || names.has(me);
  const live = new Set(games.filter((g) => g.winner === null).map((g) => g.id));
  const context: Context = { competition, names, canRun, live };
  const length =
    competition.format === 'tally'
      ? `${competition.players.length} players`
      : competition.bestOf === 1
        ? 'single frames'
        : `best of ${competition.bestOf}`;

  return (
    <Screen>
      <BackHeader
        href={playPath}
        label="Back to Play"
        title={`${FORMAT_NAMES[competition.format]}, ${length}`}
      />

      {view.champion && <Champion player={names.get(view.champion)} />}

      {competition.format === 'tally' ? (
        <Tally context={context} view={view} games={games} />
      ) : (
        <>
          {view.tables.map((table, i) => (
            <Entrance key={table.group ?? 'league'} index={i} className="mt-6">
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
            </Entrance>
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
    </Screen>
  );
}

function Champion({ player }: { player: Player | undefined }) {
  if (!player) return null;
  return (
    <Entrance className="mt-6 flex-row items-center gap-4 bg-gold p-4">
      <Icon name="trophy" size={36} colour={colours.ink} />
      <View accessible accessibilityRole="summary" accessibilityLabel={`Champion: ${player.name}`}>
        <Text className="font-sans-semibold text-sm text-ink">Champion</Text>
        <Text className="font-sans-extrabold text-3xl tracking-tighter text-ink">
          {player.name}
        </Text>
      </View>
    </Entrance>
  );
}

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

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
  const cell = 'text-right';
  return (
    <View accessibilityLabel={title}>
      <Text className="pb-2 text-sm text-mist">{title}</Text>
      <View
        className="flex-row py-1"
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <Text className="w-8 text-xs text-mist"> </Text>
        <Text className="flex-1 text-xs text-mist">Player</Text>
        <Text className={cn('w-10 text-xs text-mist', cell)}>P</Text>
        <Text className={cn('w-10 text-xs text-mist', cell)}>W</Text>
        <Text className={cn('w-14 text-xs text-mist', cell)}>+/−</Text>
      </View>
      <View className="border-y border-line">
        {standings.map((row, i) => {
          const difference = row.framesFor - row.framesAgainst;
          const gold = i < through && row.played > 0;
          const name = names.get(row.playerId)?.name ?? 'Unknown';
          return (
            <View
              key={row.playerId}
              accessible
              accessibilityLabel={`${i + 1}, ${name}: played ${row.played}, won ${row.won}, frame difference ${signed(difference)}`}
              className={cn('flex-row items-center py-2.5', i > 0 && 'border-t border-line')}
            >
              <Text className={cn('w-8 text-sm', gold && 'text-gold')}>{i + 1}</Text>
              <Text
                numberOfLines={1}
                className={cn('flex-1 font-sans-semibold', gold && 'text-gold')}
              >
                {name}
              </Text>
              <Text className={cn('w-10', cell, gold && 'text-gold')}>{row.played}</Text>
              <Text className={cn('w-10 font-sans-extrabold text-lg', cell, gold && 'text-gold')}>
                {row.won}
              </Text>
              <Text className={cn('w-14', cell, gold && 'text-gold')}>{signed(difference)}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function Rounds({
  fixtures,
  members,
  context,
}: {
  fixtures: Fixture[];
  members: string[];
  context: Context;
}) {
  const rounds = [...new Set(fixtures.map((f) => f.round))];
  return (
    <View className="mt-5 gap-5">
      {rounds.map((round) => {
        const these = fixtures.filter((f) => f.round === round);
        const playing = these.flatMap((f) => f.players);
        const sittingOut = members.filter((id) => !playing.includes(id));
        return (
          <View key={round}>
            <View className="flex-row justify-between">
              <Text accessibilityRole="header" className="text-sm text-mist">
                Round {round}
              </Text>
              {sittingOut.length > 0 && (
                <Text className="text-sm text-mist">
                  {sittingOut.map((id) => firstName(context.names.get(id)?.name ?? '')).join(', ')}{' '}
                  sits out
                </Text>
              )}
            </View>
            <View className="mt-2 gap-2">
              {these.map((fixture) => (
                <FixtureRow key={fixture.key} fixture={fixture} context={context} />
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

function Bracket({
  rounds,
  context,
  heading,
}: {
  rounds: Fixture[][];
  context: Context;
  heading: boolean;
}) {
  return (
    <View accessibilityLabel="Knockout" className={heading ? 'mt-8' : 'mt-6'}>
      {heading && (
        <View className="mb-3 flex-row items-center gap-1.5">
          <Icon name="trophy" size={16} colour={colours.mist} />
          <Text accessibilityRole="header" className="text-sm text-mist">
            Knockout
          </Text>
        </View>
      )}
      <View className="gap-5">
        {rounds.map((fixtures, i) => (
          <View key={i}>
            <Text accessibilityRole="header" className="font-sans-semibold text-sm">
              {roundName(i + 1, rounds.length)}
            </Text>
            <View className="mt-2 gap-2">
              {fixtures.map((fixture) => (
                <FixtureRow key={fixture.key} fixture={fixture} context={context} />
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/** A match between two, as three columns: one player, the score or "v", the other. */
function Row({ left, middle, right }: { left: ReactNode; middle: ReactNode; right: ReactNode }) {
  return (
    <>
      <View className="min-w-0 flex-1">{left}</View>
      <View className="items-center">{middle}</View>
      <View className="min-w-0 flex-1 items-end">{right}</View>
    </>
  );
}

const rowBox = 'min-h-12 flex-row items-center gap-3 bg-panel px-3';

function FixtureRow({ fixture, context }: { fixture: Fixture; context: Context }) {
  const api = useApi();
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
      router.push(gamePath(game.id));
      setStarting(false);
    } catch {
      setError('Could not start. It may have just started on another phone.');
      setStarting(false);
    }
  }

  const side = (id: string | null) => (
    <Text
      numberOfLines={1}
      className={cn(
        !id && 'text-mist',
        fixture.winner !== null &&
          fixture.winner !== undefined &&
          (fixture.winner === id ? 'font-sans-semibold text-gold' : 'text-mist'),
      )}
    >
      {name(id)}
    </Text>
  );
  const middle = fixture.bye ? (
    <Text className="text-xs text-mist">bye</Text>
  ) : fixture.framesWon ? (
    <Text className="font-sans-extrabold text-lg">{fixture.framesWon.join('–')}</Text>
  ) : (
    <Text className="text-sm text-mist">v</Text>
  );

  let body: ReactNode;
  if (fixture.gameId) {
    const gameId = fixture.gameId;
    body = (
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${name(a)} ${fixture.framesWon?.[0] ?? 0}, ${name(b)} ${fixture.framesWon?.[1] ?? 0}${isLive ? ', live' : ''}`}
        onPress={() => router.push(gamePath(gameId))}
        className={cn(rowBox, isLive && 'border border-red')}
      >
        <Row left={side(a)} middle={middle} right={side(fixture.bye ? null : b)} />
        {isLive && (
          <View className="absolute -top-2 right-2 flex-row items-center gap-1 bg-red px-1.5">
            <Icon name="live" size={12} />
            <Text className="font-sans-bold text-[10px]">Live</Text>
          </View>
        )}
      </Pressable>
    );
  } else if (ready && context.canRun) {
    body = (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Play ${name(a)} against ${name(b)}`}
        disabled={starting}
        onPress={() => void start()}
        className={cn(rowBox, 'border border-gold/60')}
      >
        <Row
          left={side(a)}
          middle={
            <View className="size-8 items-center justify-center bg-red">
              <Icon name="play" size={16} filled />
            </View>
          }
          right={side(b)}
        />
      </Pressable>
    );
  } else {
    body = (
      <View className={rowBox}>
        <Row left={side(a)} middle={middle} right={side(fixture.bye ? null : b)} />
      </View>
    );
  }

  return (
    <View>
      {body}
      {error !== '' && (
        <Text accessibilityRole="alert" className="mt-1 text-sm text-red">
          {error}
        </Text>
      )}
    </View>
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
        <Entrance className="mt-6">
          <Button
            variant="primary"
            icon="play"
            className="py-4"
            textClassName="text-lg"
            onPress={() => setPicking(true)}
          >
            New frame
          </Button>
        </Entrance>
      )}
      <Entrance index={1} className="mt-6">
        <Table
          title="Tonight"
          standings={standings}
          names={context.names}
          through={leading ? 1 : 0}
        />
      </Entrance>
      {frames.length > 0 && (
        <View className="mt-8">
          <Text accessibilityRole="header" className="text-sm text-mist">
            Frames
          </Text>
          <View className="mt-2 gap-2">
            {frames.map((game) => {
              const player = (side: 0 | 1) => (
                <Text
                  numberOfLines={1}
                  className={cn(game.winner === side && 'font-sans-semibold text-gold')}
                >
                  {firstName(game.players[side].name)}
                </Text>
              );
              return (
                <Pressable
                  key={game.id}
                  accessibilityRole="link"
                  accessibilityLabel={`${game.players[0].name} against ${game.players[1].name}, ${game.winner === null ? 'live' : game.frameScores.join(' to ')}`}
                  onPress={() => router.push(gamePath(game.id))}
                  className={cn(rowBox, game.winner === null && 'border border-red')}
                >
                  <Row
                    left={player(0)}
                    middle={
                      game.winner === null ? (
                        <View className="flex-row items-center gap-1">
                          <Icon name="live" size={14} colour={colours.red} />
                          <Text className="text-sm text-red">Live</Text>
                        </View>
                      ) : (
                        <Text className="font-sans-extrabold text-lg">
                          {game.frameScores.join('–')}
                        </Text>
                      )
                    }
                    right={player(1)}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
      <Sheet open={picking} onClose={() => setPicking(false)} title="New frame">
        <PickTwo context={context} onStarted={() => setPicking(false)} />
      </Sheet>
    </>
  );
}

/** Picks who plays the next frame of a tally. The first picked breaks. */
function PickTwo({ context, onStarted }: { context: Context; onStarted: () => void }) {
  const api = useApi();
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
      onStarted();
      router.push(gamePath(game.id));
    } catch {
      setError('Could not start the frame. Check your connection.');
      setStarting(false);
    }
  }

  return (
    <View>
      <Text className="text-sm text-mist">Who's playing?</Text>
      <PlayerPicker players={players} picked={picked} onToggle={toggle} />
      {picked.length === 2 && (
        <Text accessibilityLiveRegion="polite" className="mt-6 text-sm">
          {firstName(players.find((p) => p.id === picked[0])?.name ?? '')} to break.
        </Text>
      )}
      {error !== '' && (
        <Text accessibilityRole="alert" className="mt-3 text-sm text-red">
          {error}
        </Text>
      )}
      <Button
        variant="primary"
        icon="play"
        className="mt-6"
        textClassName="text-lg"
        disabled={picked.length !== 2 || starting}
        onPress={() => void start()}
      >
        Start frame
      </Button>
    </View>
  );
}
