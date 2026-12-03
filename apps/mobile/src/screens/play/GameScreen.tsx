import { useApi, useAuth, useGame } from '@snooker365/client';
import {
  BALL_VALUES,
  BEST_OF,
  COLOURS,
  ballsOn,
  competitionPath,
  currentFrame,
  firstName,
  framesToWin,
  highBreaks,
  minimumFoul,
  other,
  playPath,
  pointsRemaining,
  frameLead,
  replay,
  snookersRequired,
  type Ball as BallName,
  type BestOf,
  type FrameState,
  type Game,
  type GameState,
  type Shot,
} from '@snooker365/shared';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ball } from '../../components/play/Ball.tsx';
import { Scoreboard } from '../../components/play/Scoreboard.tsx';
import { Stepper } from '../../components/play/Stepper.tsx';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button, IconButton } from '../../components/ui/Button.tsx';
import { cn } from '../../components/ui/cn.ts';
import { colours } from '../../components/ui/colours.ts';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { Icon, type IconName } from '../../components/ui/Icon.tsx';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Sheet } from '../../components/ui/Sheet.tsx';
import { Headline, Text } from '../../components/ui/Text.tsx';

/** A game's live scoreboard. The scorer taps balls; everyone else watches it update. */
export function GameScreen({ id }: { id: string }) {
  const live = useGame(id);
  const me = useAuth().useSession().data?.user.id;

  if (!live.game) {
    return (
      <Screen>
        <BackHeader href={playPath} label="Back" returnToPrevious />
        <LoadState failed={live.failed} onRetry={live.retry} />
      </Screen>
    );
  }
  const game = live.game;
  const canDelete =
    !game.competitionId && (game.scorerId === me || game.players.some((p) => p.id === me));
  return <GameView {...live} game={game} isScorer={game.scorerId === me} canDelete={canDelete} />;
}

/**
 * Deletes the game, for one started by mistake or not worth keeping, on a second tap. Tournament
 * games stay, because the draw points at them.
 */
function DeleteGame({ game, first = false }: { game: Game; first?: boolean }) {
  const api = useApi();
  const [sure, setSure] = useState(false);
  const [state, setState] = useState<'idle' | 'deleting' | 'failed'>('idle');
  const over = replay(game.bestOf, game.shots).winner !== null;

  const remove = () => {
    if (state === 'deleting') return;
    setState('deleting');
    api.deleteGame(game.id).then(
      () => router.dismissTo(playPath),
      () => setState('failed'),
    );
  };
  return (
    <>
      <ActionRow
        first={first}
        icon="erase"
        danger={sure}
        label={
          sure
            ? 'Tap again to delete it for both players'
            : over
              ? 'Delete the match'
              : 'Stop and delete the match'
        }
        onPress={() => (sure ? remove() : setSure(true))}
      />
      {state === 'failed' && (
        <Text accessibilityRole="alert" className="pb-2 text-sm text-red">
          The match wasn't deleted. Check your connection and try again.
        </Text>
      )}
    </>
  );
}

type Live = ReturnType<typeof useGame>;

const capital = (word: string) => `${word[0]!.toUpperCase()}${word.slice(1)}`;

function GameView({
  game,
  isScorer,
  error,
  shoot,
  undo,
  handOver,
  canDelete,
}: Omit<Live, 'game'> & { game: Game; isScorer: boolean; canDelete: boolean }) {
  const state = replay(game.bestOf, game.shots);
  const frame = currentFrame(state);
  const [sheet, setSheet] = useState<'foul' | 'more' | 'fix' | null>(null);
  const close = () => setSheet(null);
  const over = state.winner !== null;
  /** A shot from a sheet: record it and close the sheet. */
  const fromSheet = (shot: Shot) => {
    shoot(shot);
    close();
  };

  return (
    <Screen>
      <BackHeader
        href={playPath}
        label="Back. The game keeps going."
        returnToPrevious
        title={`Frame ${state.frames.length}, ${state.bestOf === 1 ? 'single frame' : `best of ${state.bestOf}`}`}
        action={
          isScorer ? (
            <IconButton
              icon="more"
              label="More"
              variant="quiet"
              size={44}
              onPress={() => setSheet('more')}
            />
          ) : (
            <View className="flex-row items-center gap-1.5 bg-red px-2 py-1">
              <Icon name="live" size={14} />
              <Text className="font-sans-bold text-xs">Live</Text>
            </View>
          )
        }
      />

      <View className="mt-3">
        <Scoreboard players={game.players} frame={frame} framesWon={state.framesWon} />
      </View>

      {over ? (
        <Result
          game={game}
          state={state}
          isScorer={isScorer}
          canDelete={canDelete}
          shoot={shoot}
          undo={undo}
        />
      ) : (
        <View className="flex-1">
          <BreakPanel game={game} frame={frame} />
          <Note game={game} state={state} frame={frame} error={error} />
          {isScorer ? (
            <ScorerPad
              game={game}
              frame={frame}
              shoot={shoot}
              undo={undo}
              onFoul={() => setSheet('foul')}
            />
          ) : (
            <Text className="mt-auto pt-6 text-center text-sm text-mist">
              {game.players.find((p) => p.id === game.scorerId)?.name ?? 'A friend'} is scoring.
            </Text>
          )}
        </View>
      )}

      {isScorer && (
        <>
          <Sheet
            open={sheet === 'foul'}
            onClose={close}
            title={`Foul. Points to ${firstName(game.players[other(frame.striker)].name)}`}
          >
            <FoulForm frame={frame} onFoul={fromSheet} />
          </Sheet>
          <Sheet open={sheet === 'more'} onClose={close} title="Game">
            <MoreActions
              game={game}
              state={state}
              onFix={() => setSheet('fix')}
              onShot={fromSheet}
              onHandOver={(scorerId) => {
                handOver(scorerId);
                close();
              }}
              canDelete={canDelete}
            />
          </Sheet>
          <Sheet open={sheet === 'fix'} onClose={close} title="Fix the score">
            <FixForm game={game} frame={frame} onFix={fromSheet} />
          </Sheet>
        </>
      )}
    </Screen>
  );
}

/** The break, who is ahead, and what is left, as live matches show them. */
function BreakPanel({ game, frame }: { game: Game; frame: FrameState }) {
  const lead = frameLead(frame);
  const number = 'font-sans-extrabold text-3xl tracking-tight';
  return (
    <Entrance index={1} className="mt-3 flex-row items-end bg-panel px-4 py-3">
      <View accessible accessibilityLabel={`Break: ${frame.currentBreak}`} className="flex-1">
        <Text className="text-xs text-mist">Break</Text>
        <Text className={cn(number, 'text-gold')}>{frame.currentBreak}</Text>
      </View>
      <View
        accessible
        accessibilityLabel={lead ? `${game.players[lead.side].name} ahead by ${lead.by}` : 'Level'}
        className="flex-1 items-center"
      >
        <Text numberOfLines={1} className="text-xs text-mist">
          {lead ? `${firstName(game.players[lead.side].name)} ahead` : 'Ahead'}
        </Text>
        <Text className={number}>{lead ? lead.by : 'Level'}</Text>
      </View>
      <View
        accessible
        accessibilityLabel={`Remaining: ${pointsRemaining(frame)}`}
        className="flex-1 items-end"
      >
        <Text className="text-xs text-mist">Remaining</Text>
        <Text className={number}>{pointsRemaining(frame)}</Text>
      </View>
    </Entrance>
  );
}

/** One line on what matters now: an error, a frame just won, or snookers needed. */
function Note({
  game,
  state,
  frame,
  error,
}: {
  game: Game;
  state: GameState;
  frame: FrameState;
  error: string;
}) {
  const name = (side: 0 | 1) => firstName(game.players[side].name);
  const previous = state.frames.at(-2);
  const fresh = frame.scores[0] + frame.scores[1] === 0 && frame.reds === 15;
  const behind = ([0, 1] as const).find((side) => snookersRequired(frame, side) > 0);

  let text = '';
  if (error) text = error;
  else if (previous?.winner != null && fresh) {
    text = `${name(previous.winner)} won frame ${state.frames.length - 1}, ${previous.scores.join('–')}. ${name(frame.breaker)} to break.`;
  } else if (frame.phase === 'respot') text = 'Scores level. The black is re-spotted.';
  else if (behind !== undefined) {
    const count = snookersRequired(frame, behind);
    text = `${name(behind)} needs ${count} snooker${count === 1 ? '' : 's'}.`;
  }

  return (
    <Text
      accessibilityRole={error ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
      className={cn('mt-2 min-h-5 text-sm', error ? 'text-red' : 'text-mist')}
    >
      {text}
    </Text>
  );
}

function PadButton({
  ball,
  label,
  size,
  caption,
  disabled,
  onPress,
  className,
}: {
  ball: BallName;
  label: string;
  size: number;
  caption: React.ReactNode;
  disabled: boolean;
  onPress: () => void;
  className?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      className={cn(
        'items-center justify-center gap-1.5 bg-panel py-3 active:scale-95',
        disabled && 'opacity-25',
        className,
      )}
    >
      <Ball ball={ball} size={size} />
      {caption}
    </Pressable>
  );
}

function ScorerPad({
  game,
  frame,
  shoot,
  undo,
  onFoul,
}: {
  game: Game;
  frame: FrameState;
  shoot: (shot: Shot) => void;
  undo: () => void;
  onFoul: () => void;
}) {
  const on = ballsOn(frame);
  const next = firstName(game.players[other(frame.striker)].name);

  return (
    <Entrance index={2} className="mt-auto pt-4">
      <View accessibilityLabel="Tap the ball potted" className="flex-row gap-3">
        <PadButton
          ball="red"
          size={76}
          label={`Red, ${frame.reds} left`}
          disabled={!on.includes('red')}
          onPress={() => shoot({ type: 'pot', ball: 'red' })}
          className="flex-[1.1]"
          caption={
            <Text className="text-sm">
              <Text className="font-sans-semibold text-sm">Red</Text>{' '}
              <Text className="text-sm text-mist">{frame.reds} left</Text>
            </Text>
          }
        />
        <View className="flex-[2] flex-row flex-wrap justify-between gap-y-3">
          {COLOURS.map((ball) => (
            <PadButton
              key={ball}
              ball={ball}
              size={42}
              label={`${capital(ball)}, ${BALL_VALUES[ball]}`}
              disabled={!on.includes(ball)}
              onPress={() => shoot({ type: 'pot', ball })}
              className="w-[30.5%]"
              caption={<Text className="text-xs text-mist">{BALL_VALUES[ball]}</Text>}
            />
          ))}
        </View>
      </View>
      <View className="mt-3 flex-row gap-3">
        <Button variant="secondary" onPress={onFoul}>
          Foul
        </Button>
        <IconButton
          icon="undo"
          label="Undo"
          variant="secondary"
          disabled={game.shots.length === 0}
          onPress={undo}
        />
        <Button variant="light" className="flex-1" onPress={() => shoot({ type: 'miss' })}>
          {`Miss. ${next} to play`}
        </Button>
      </View>
    </Entrance>
  );
}

function FoulForm({ frame, onFoul }: { frame: FrameState; onFoul: (shot: Shot) => void }) {
  const [redsLost, setRedsLost] = useState(0);
  const lowest = minimumFoul(frame);
  return (
    <View>
      <View className="flex-row gap-2">
        {[4, 5, 6, 7].map((points) => (
          <Pressable
            key={points}
            accessibilityRole="button"
            accessibilityLabel={`${points} points`}
            accessibilityState={{ disabled: points < lowest }}
            disabled={points < lowest}
            onPress={() => onFoul({ type: 'foul', points, ...(redsLost > 0 && { redsLost }) })}
            className={cn(
              'min-h-16 flex-1 items-center justify-center bg-panel active:scale-95',
              points < lowest && 'opacity-25',
            )}
          >
            <Text className="font-sans-extrabold text-3xl">{points}</Text>
          </Pressable>
        ))}
      </View>
      {frame.phase === 'reds' && frame.reds > 0 && (
        <View className="mt-5 flex-row items-center justify-between gap-4">
          <Text className="text-sm text-mist">Reds that went down</Text>
          <Stepper
            label="Reds that went down"
            value={redsLost}
            max={frame.reds}
            onChange={setRedsLost}
          />
        </View>
      )}
    </View>
  );
}

function ActionRow({
  icon,
  label,
  onPress,
  danger = false,
  first = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
  first?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={cn('min-h-12 flex-row items-center gap-3 py-3', !first && 'border-t border-line')}
    >
      <Icon name={icon} colour={colours.mist} />
      <Text className={cn(danger && 'text-red')}>{label}</Text>
    </Pressable>
  );
}

function MoreActions({
  game,
  state,
  onFix,
  onShot,
  onHandOver,
  canDelete,
}: {
  game: Game;
  state: GameState;
  onFix: () => void;
  onShot: (shot: Shot) => void;
  onHandOver: (scorerId: string) => void;
  canDelete: boolean;
}) {
  const [conceding, setConceding] = useState(false);
  const frame = currentFrame(state);
  const striker = firstName(game.players[frame.striker].name);
  const lengths = BEST_OF.filter(
    (n) => n !== state.bestOf && framesToWin(n) >= Math.max(...state.framesWon),
  );

  return (
    <View>
      <View className="border-y border-line">
        <ActionRow first icon="edit" label="Fix the score" onPress={onFix} />
        <ActionRow
          icon="concede"
          danger={conceding}
          label={conceding ? `Tap again: ${striker} concedes` : `${striker} concedes the frame`}
          onPress={() => (conceding ? onShot({ type: 'concede' }) : setConceding(true))}
        />
        {game.players
          // Someone without the app cannot score.
          .filter((p) => p.id !== game.scorerId && !p.guest)
          .map((player) => (
            <ActionRow
              key={player.id}
              icon="handOver"
              label={`Let ${firstName(player.name)} score`}
              onPress={() => onHandOver(player.id)}
            />
          ))}
        {canDelete && <DeleteGame game={game} />}
      </View>
      <Text className="mt-6 text-sm text-mist">Length</Text>
      <View className="mt-2 flex-row gap-2">
        {lengths.map((bestOf) => (
          <Pressable
            key={bestOf}
            accessibilityRole="button"
            accessibilityLabel={bestOf === 1 ? 'Single frame' : `Best of ${bestOf}`}
            onPress={() => onShot({ type: 'bestOf', bestOf })}
            className="min-h-12 flex-1 items-center justify-center bg-panel active:bg-line"
          >
            <Text className="font-sans-semibold">{bestOf === 1 ? '1' : `Bo${bestOf}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function FixForm({
  game,
  frame,
  onFix,
}: {
  game: Game;
  frame: FrameState;
  onFix: (shot: Shot) => void;
}) {
  const [scores, setScores] = useState<[number, number]>([...frame.scores]);
  const [reds, setReds] = useState(frame.reds);
  return (
    <View>
      <Text className="text-sm text-mist">
        For anything missed. Everyone watching sees the change.
      </Text>
      <View className="mt-5 gap-4">
        {([0, 1] as const).map((side) => (
          <View key={side} className="flex-row items-center justify-between gap-4">
            <Text className="font-sans-semibold">{firstName(game.players[side].name)}</Text>
            <Stepper
              label={`${game.players[side].name}'s score`}
              value={scores[side]}
              max={999}
              onChange={(value) =>
                setScores((current) => (side === 0 ? [value, current[1]] : [current[0], value]))
              }
            />
          </View>
        ))}
        <View className="flex-row items-center justify-between gap-4">
          <Text className="font-sans-semibold">Reds left</Text>
          <Stepper label="Reds left" value={reds} max={15} onChange={setReds} />
        </View>
      </View>
      <Button
        variant="primary"
        icon="tick"
        className="mt-6"
        textClassName="text-lg"
        onPress={() => onFix({ type: 'fix', scores, reds })}
      >
        Save score
      </Button>
    </View>
  );
}

/** The game is over: who won, the frames, and the best breaks. */
function Result({
  game,
  state,
  isScorer,
  canDelete,
  shoot,
  undo,
}: {
  game: Game;
  state: GameState;
  isScorer: boolean;
  canDelete: boolean;
  shoot: (shot: Shot) => void;
  undo: () => void;
}) {
  const winner = state.winner ?? 0;
  const breaks = highBreaks(state);
  const longer = BEST_OF.find((n) => n > state.bestOf) as BestOf | undefined;
  const back = game.competitionId ? competitionPath(game.competitionId) : playPath;

  return (
    <View accessibilityLabel="Result" className="mt-6 flex-1">
      <Entrance>
        <View className="flex-row items-center gap-1.5 self-start bg-gold px-2.5 py-1">
          <Icon name="trophy" size={16} colour={colours.ink} />
          <Text className="font-sans-semibold text-sm text-ink">
            {state.bestOf === 1 ? 'Frame won' : 'Match won'}
          </Text>
        </View>
      </Entrance>
      <Entrance index={1} className="border-l-4 border-gold bg-panel px-4 py-4">
        <Headline className="text-4xl leading-10">
          {`${game.players[winner].name} wins${state.bestOf > 1 ? ` ${state.framesWon[winner]}–${state.framesWon[other(winner)]}` : ''}`}
        </Headline>
      </Entrance>

      <View className="mt-5 flex-row border-y border-line">
        {([0, 1] as const).map((side) => (
          <View
            key={side}
            accessible
            accessibilityLabel={`${firstName(game.players[side].name)}, best break: ${breaks[side]}`}
            className={cn('flex-1 py-3', side === 1 && 'border-l border-line pl-4')}
          >
            <Text className="text-sm text-mist">
              {firstName(game.players[side].name)}, best break
            </Text>
            <Text className="mt-1 font-sans-extrabold text-4xl leading-10 tracking-tighter">
              {breaks[side]}
            </Text>
          </View>
        ))}
      </View>

      {state.frames.length > 1 && (
        <View accessibilityLabel="Frames" className="mt-4">
          {state.frames.map((frame, index) => (
            <View
              key={index}
              className={cn('flex-row justify-between py-2', index > 0 && 'border-t border-line')}
            >
              <Text className="text-sm text-mist">Frame {index + 1}</Text>
              <Text className="font-sans-semibold text-sm">{frame.scores.join('–')}</Text>
            </View>
          ))}
        </View>
      )}

      <View className="mt-auto gap-3 pt-8">
        {isScorer && longer && (
          <Button
            variant="secondary"
            icon="arrow"
            onPress={() => shoot({ type: 'bestOf', bestOf: longer })}
          >
            {`Keep playing: best of ${longer}`}
          </Button>
        )}
        <View className="flex-row gap-3">
          {isScorer && <IconButton icon="undo" label="Undo" variant="secondary" onPress={undo} />}
          <Button
            variant="primary"
            className="flex-1"
            textClassName="text-lg"
            onPress={() => router.dismissTo(back)}
          >
            {game.competitionId ? 'Back to the table' : 'Back to Play'}
          </Button>
        </View>
        {canDelete && (
          <View className="border-t border-line">
            <DeleteGame first game={game} />
          </View>
        )}
      </View>
    </View>
  );
}
