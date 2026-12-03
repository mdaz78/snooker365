import {
  BALL_VALUES,
  BEST_OF,
  COLOURS,
  ballsOn,
  currentFrame,
  firstName,
  framesToWin,
  highBreaks,
  minimumFoul,
  other,
  pointsRemaining,
  frameLead,
  replay,
  snookersRequired,
  type BestOf,
  type FrameState,
  type Game,
  type GameState,
  type Shot,
  competitionPath,
  playPath,
} from '@snooker365/shared';
import { useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { LoadState } from '../../components/LoadState.tsx';
import { Ball } from '../../components/play/Ball.tsx';
import { Scoreboard } from '../../components/play/Scoreboard.tsx';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button, buttonClass } from '../../components/ui/Button.tsx';
import { cx } from '../../components/ui/cx.ts';
import { IconButton } from '../../components/ui/IconButton.tsx';
import { Icon } from '../../components/ui/icons.tsx';
import { Sheet } from '../../components/ui/Sheet.tsx';
import { useApi, useAuth, useGame } from '@snooker365/client';

/** A game's live scoreboard. The scorer taps balls; everyone else watches it update. */
export function GameScreen() {
  const id = useParams().id ?? '';
  const live = useGame(id);
  const me = useAuth().useSession().data?.user.id;

  if (!live.game) {
    return (
      <div className="flex flex-col">
        <BackHeader to={playPath} backLabel="Back" returnToPrevious />
        <LoadState failed={live.failed} onRetry={live.retry} />
      </div>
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
function DeleteGame({ game, className }: { game: Game; className: string }) {
  const api = useApi();
  const navigate = useNavigate();
  const [sure, setSure] = useState(false);
  const [state, setState] = useState<'idle' | 'deleting' | 'failed'>('idle');
  const over = replay(game.bestOf, game.shots).winner !== null;

  const remove = () => {
    setState('deleting');
    api.deleteGame(game.id).then(
      () => void navigate(playPath, { replace: true }),
      () => setState('failed'),
    );
  };
  return (
    <>
      <button
        type="button"
        className={cx(className, sure && 'text-red')}
        disabled={state === 'deleting'}
        onClick={() => (sure ? remove() : setSure(true))}
      >
        <Icon name="erase" className="size-5 text-mist" />
        {sure
          ? 'Tap again to delete it for both players'
          : over
            ? 'Delete the match'
            : 'Stop and delete the match'}
      </button>
      {state === 'failed' && (
        <p role="alert" className="py-2 text-sm text-red">
          The match wasn't deleted. Check your connection and try again.
        </p>
      )}
    </>
  );
}

type Live = ReturnType<typeof useGame>;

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

  return (
    <div className="flex min-h-[calc(100dvh-3.75rem)] flex-col pb-4">
      <BackHeader
        to={playPath}
        backLabel="Back. The game keeps going."
        returnToPrevious
        action={
          isScorer ? (
            <IconButton icon="more" label="More" variant="quiet" onClick={() => setSheet('more')} />
          ) : (
            <span className="flex items-center gap-1.5 bg-red px-2 py-1 text-xs font-bold">
              <Icon name="live" className="size-3.5" />
              Live
            </span>
          )
        }
      >
        <span className="block text-center">
          <span className="block font-semibold text-ice">Frame {state.frames.length}</span>
          <span className="block text-xs">
            {state.bestOf === 1 ? 'Single frame' : `Best of ${state.bestOf}`}
          </span>
        </span>
      </BackHeader>

      <div className="mt-3">
        <Scoreboard players={game.players} frame={frame} framesWon={state.framesWon} />
      </div>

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
        <>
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
            <p className="mt-auto pt-6 text-center text-sm text-mist">
              {game.players.find((p) => p.id === game.scorerId)?.name ?? 'A friend'} is scoring.
            </p>
          )}
        </>
      )}

      {isScorer && (
        <>
          <Sheet
            open={sheet === 'foul'}
            onClose={close}
            title={`Foul. Points to ${firstName(game.players[other(frame.striker)].name)}`}
          >
            <FoulForm
              frame={frame}
              onFoul={(shot) => {
                shoot(shot);
                close();
              }}
            />
          </Sheet>
          <Sheet open={sheet === 'more'} onClose={close} title="Game">
            <MoreActions
              game={game}
              state={state}
              onFix={() => setSheet('fix')}
              onShot={(shot) => {
                shoot(shot);
                close();
              }}
              onHandOver={(scorerId) => {
                handOver(scorerId);
                close();
              }}
              canDelete={canDelete}
            />
          </Sheet>
          <Sheet open={sheet === 'fix'} onClose={close} title="Fix the score">
            <FixForm
              game={game}
              frame={frame}
              onFix={(shot) => {
                shoot(shot);
                close();
              }}
            />
          </Sheet>
        </>
      )}
    </div>
  );
}

/** The break, who is ahead, and what is left, as live matches show them. */
function BreakPanel({ game, frame }: { game: Game; frame: FrameState }) {
  const lead = frameLead(frame);
  return (
    <section
      aria-label="Frame"
      className="entrance mt-3 grid grid-cols-3 items-end bg-panel px-4 py-3"
      style={{ '--i': 1 } as CSSProperties}
    >
      <div>
        <div className="text-xs text-mist">Break</div>
        <div key={frame.currentBreak} className="headline animate-bump text-3xl text-gold">
          {frame.currentBreak}
        </div>
      </div>
      <div className="min-w-0 text-center">
        <div className="truncate text-xs text-mist">
          {lead ? `${firstName(game.players[lead.side].name)} ahead` : 'Ahead'}
        </div>
        <div className="headline text-3xl">{lead ? lead.by : 'Level'}</div>
      </div>
      <div className="text-right">
        <div className="text-xs text-mist">Remaining</div>
        <div className="headline text-3xl">{pointsRemaining(frame)}</div>
      </div>
    </section>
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
    <p
      className={cx('mt-2 min-h-5 text-sm', error ? 'text-red' : 'text-mist')}
      role={error ? 'alert' : undefined}
      aria-live="polite"
    >
      {text}
    </p>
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
  const pot = (ball: (typeof on)[number]) => shoot({ type: 'pot', ball });
  const next = firstName(game.players[other(frame.striker)].name);
  const padButton =
    'flex flex-col items-center justify-center gap-1.5 bg-panel py-3 transition-[opacity,transform] active:scale-95 disabled:opacity-25 disabled:active:scale-100 focus-visible:outline-2 focus-visible:outline-gold';

  return (
    <section
      aria-label="Tap the ball potted"
      className="entrance mt-auto pt-4"
      style={{ '--i': 2 } as CSSProperties}
    >
      <div className="grid grid-cols-[1.1fr_2fr] gap-3">
        <button
          type="button"
          className={padButton}
          disabled={!on.includes('red')}
          onClick={() => pot('red')}
          aria-label={`Red, ${frame.reds} left`}
        >
          <Ball ball="red" className="size-20" />
          <span className="text-sm">
            <span className="font-semibold">Red</span>{' '}
            <span className="text-mist">{frame.reds} left</span>
          </span>
        </button>
        <div className="grid grid-cols-3 gap-3">
          {COLOURS.map((ball) => (
            <button
              key={ball}
              type="button"
              className={padButton}
              disabled={!on.includes(ball)}
              onClick={() => pot(ball)}
              aria-label={`${ball[0]!.toUpperCase()}${ball.slice(1)}, ${BALL_VALUES[ball]}`}
            >
              <Ball ball={ball} className="size-11" />
              <span className="text-xs text-mist">{BALL_VALUES[ball]}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-[auto_auto_1fr] gap-3">
        <Button onClick={onFoul}>Foul</Button>
        <IconButton icon="undo" label="Undo" disabled={game.shots.length === 0} onClick={undo} />
        <Button variant="light" onClick={() => shoot({ type: 'miss' })}>
          Miss. {next} to play
        </Button>
      </div>
    </section>
  );
}

function FoulForm({ frame, onFoul }: { frame: FrameState; onFoul: (shot: Shot) => void }) {
  const [redsLost, setRedsLost] = useState(0);
  const lowest = minimumFoul(frame);
  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {[4, 5, 6, 7].map((points) => (
          <button
            key={points}
            type="button"
            disabled={points < lowest}
            onClick={() => onFoul({ type: 'foul', points, ...(redsLost > 0 && { redsLost }) })}
            className="headline min-h-16 bg-panel text-3xl transition-transform active:scale-95 disabled:opacity-25 focus-visible:outline-2 focus-visible:outline-gold"
          >
            {points}
          </button>
        ))}
      </div>
      {frame.phase === 'reds' && frame.reds > 0 && (
        <div className="mt-5 flex items-center justify-between gap-4">
          <span className="text-sm text-mist">Reds that went down</span>
          <Stepper
            label="Reds that went down"
            value={redsLost}
            max={frame.reds}
            onChange={setRedsLost}
          />
        </div>
      )}
    </div>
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
  const striker = game.players[frame.striker];
  const lengths = BEST_OF.filter(
    (n) => n !== state.bestOf && framesToWin(n) >= Math.max(...state.framesWon),
  );
  const row =
    'flex min-h-12 w-full items-center gap-3 py-3 text-left hover:text-gold focus-visible:outline-2 focus-visible:outline-gold';

  return (
    <div>
      <ul className="divide-y divide-line border-y border-line">
        <li>
          <button type="button" className={row} onClick={onFix}>
            <Icon name="edit" className="size-5 text-mist" />
            Fix the score
          </button>
        </li>
        <li>
          <button
            type="button"
            className={cx(row, conceding && 'text-red')}
            onClick={() => (conceding ? onShot({ type: 'concede' }) : setConceding(true))}
          >
            <Icon name="concede" className="size-5 text-mist" />
            {conceding
              ? `Tap again: ${firstName(striker.name)} concedes`
              : `${firstName(striker.name)} concedes the frame`}
          </button>
        </li>
        {game.players
          // Someone without the app cannot score.
          .filter((p) => p.id !== game.scorerId && !p.guest)
          .map((player) => (
            <li key={player.id}>
              <button type="button" className={row} onClick={() => onHandOver(player.id)}>
                <Icon name="handOver" className="size-5 text-mist" />
                Let {firstName(player.name)} score
              </button>
            </li>
          ))}
        {canDelete && (
          <li>
            <DeleteGame game={game} className={row} />
          </li>
        )}
      </ul>
      <h3 className="mt-6 text-sm text-mist">Length</h3>
      <div className="mt-2 flex gap-2">
        {lengths.map((bestOf) => (
          <button
            key={bestOf}
            type="button"
            onClick={() => onShot({ type: 'bestOf', bestOf })}
            className="min-h-12 flex-1 bg-panel font-semibold hover:bg-line focus-visible:outline-2 focus-visible:outline-gold"
            aria-label={bestOf === 1 ? 'Single frame' : `Best of ${bestOf}`}
          >
            {bestOf === 1 ? '1' : `Bo${bestOf}`}
          </button>
        ))}
      </div>
    </div>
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
    <div>
      <p className="text-sm text-mist">For anything missed. Everyone watching sees the change.</p>
      <div className="mt-5 space-y-4">
        {([0, 1] as const).map((side) => (
          <div key={side} className="flex items-center justify-between gap-4">
            <span className="font-semibold">{firstName(game.players[side].name)}</span>
            <Stepper
              label={`${game.players[side].name}'s score`}
              value={scores[side]}
              max={999}
              onChange={(value) =>
                setScores((current) => (side === 0 ? [value, current[1]] : [current[0], value]))
              }
            />
          </div>
        ))}
        <div className="flex items-center justify-between gap-4">
          <span className="font-semibold">Reds left</span>
          <Stepper label="Reds left" value={reds} max={15} onChange={setReds} />
        </div>
      </div>
      <Button
        variant="primary"
        className="mt-6 w-full text-lg"
        onClick={() => onFix({ type: 'fix', scores, reds })}
      >
        <Icon name="tick" />
        Save score
      </Button>
    </div>
  );
}

function Stepper({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const set = (next: number) => onChange(Math.max(0, Math.min(max, next)));
  const step =
    'grid size-11 place-items-center bg-panel text-2xl font-bold active:scale-95 focus-visible:outline-2 focus-visible:outline-gold';
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={step}
        aria-label={`${label}, one less`}
        onClick={() => set(value - 1)}
      >
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        aria-label={label}
        min={0}
        max={max}
        value={value}
        onChange={(event) => set(Math.round(Number(event.target.value) || 0))}
        className="headline h-11 w-16 bg-transparent text-center text-2xl outline-none focus-visible:ring-2 focus-visible:ring-gold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        className={step}
        aria-label={`${label}, one more`}
        onClick={() => set(value + 1)}
      >
        +
      </button>
    </div>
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

  return (
    <section aria-label="Result" className="mt-6 flex flex-1 flex-col">
      <div className="entrance animate-pop">
        <span className="inline-flex items-center gap-1.5 bg-gold px-2.5 py-1 text-sm font-semibold text-ink">
          <Icon name="trophy" className="size-4" />
          {state.bestOf === 1 ? 'Frame won' : 'Match won'}
        </span>
      </div>
      <h1
        className="entrance headline mt-0 border-l-4 border-gold bg-panel px-4 py-4 text-4xl"
        style={{ '--i': 1 } as CSSProperties}
      >
        {game.players[winner].name} wins
        {state.bestOf > 1 && ` ${state.framesWon[winner]}–${state.framesWon[other(winner)]}`}
      </h1>

      <dl className="mt-5 grid grid-cols-2 divide-x divide-line border-y border-line">
        {([0, 1] as const).map((side) => (
          <div key={side} className="py-3 pl-4 first:pl-0">
            <dt className="text-sm text-mist">{firstName(game.players[side].name)}, best break</dt>
            <dd className="headline mt-1 text-4xl">{breaks[side]}</dd>
          </div>
        ))}
      </dl>

      {state.frames.length > 1 && (
        <ol aria-label="Frames" className="mt-4 divide-y divide-line">
          {state.frames.map((frame, index) => (
            <li key={index} className="flex justify-between py-2 text-sm">
              <span className="text-mist">Frame {index + 1}</span>
              <span className="font-semibold">{frame.scores.join('–')}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-auto space-y-3 pt-8">
        {isScorer && longer && (
          <Button className="w-full" onClick={() => shoot({ type: 'bestOf', bestOf: longer })}>
            <Icon name="arrow" />
            Keep playing: best of {longer}
          </Button>
        )}
        <div className="grid grid-cols-[auto_1fr] gap-3">
          {isScorer && <IconButton icon="undo" label="Undo" onClick={undo} />}
          <Link
            to={game.competitionId ? competitionPath(game.competitionId) : playPath}
            className={buttonClass('primary', cx('text-lg', !isScorer && 'col-span-2'))}
          >
            {game.competitionId ? 'Back to the table' : 'Back to Play'}
          </Link>
        </div>
        {canDelete && (
          <DeleteGame
            game={game}
            className="flex min-h-12 w-full items-center justify-center gap-2 text-sm text-mist hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
          />
        )}
      </div>
    </section>
  );
}
