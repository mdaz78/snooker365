import {
  BEST_OF,
  FORMAT_NAMES,
  firstName,
  formatsFor,
  framesToWin,
  planCompetition,
  type BestOf,
  type Format,
  type Me,
  type Player,
} from '@snooker365/shared';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { competitionPath, gamePath } from '../../paths.ts';
import { useApi } from '../../state/api.tsx';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { cx } from '../ui/cx.ts';
import { Icon } from '../ui/icons.tsx';

/** A frame takes about this long between club players. */
export const MINUTES_PER_FRAME = 25;

const hours = (minutes: number) => Math.round((minutes / 60) * 2) / 2;

export const duration = (minutes: number) => {
  if (minutes < 60) return `${Math.round(minutes / 5) * 5} min`;
  const h = hours(minutes);
  return `${h} hour${h === 1 ? '' : 's'}`;
};

/** Such as "1.5 to 2 hours", or one length when both ends round the same. */
export const durationRange = (least: number, most: number) => {
  if (least < 60 || duration(least) === duration(most)) return duration(most);
  return `${hours(least)} to ${duration(most)}`;
};

/** A plain game between two, or a competition. */
type Choice = 'frame' | 'match' | Format;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** What the chosen format means, worked out for the player. */
function describe(choice: Choice, players: number, bestOf: BestOf, breaker: string) {
  if (choice === 'frame') return `${breaker} to break. About ${duration(MINUTES_PER_FRAME)}.`;
  if (choice === 'match') {
    const least = framesToWin(bestOf);
    return `${breaker} to break. First to ${least} frames, about ${durationRange(least * MINUTES_PER_FRAME, bestOf * MINUTES_PER_FRAME)}.`;
  }
  if (choice === 'tally') {
    return 'Play as many frames as you like, against anyone here. The table keeps count.';
  }
  const plan = planCompetition(choice, players, bestOf);
  const time = durationRange(
    plan.frames[0] * MINUTES_PER_FRAME,
    plan.frames[1] * MINUTES_PER_FRAME,
  );
  const parts = [
    choice === 'groups'
      ? `Groups of ${plan.groups.join(' and ')}, top two go through.`
      : 'The draw is random.',
    `${plural(plan.matches, 'match', 'matches')} over ${plural(plan.rounds, 'round')}${plan.byes ? `, ${plural(plan.byes, 'bye')}` : ''}.`,
    `About ${time} on one table.`,
  ];
  return parts.join(' ');
}

const choiceClass =
  'min-h-12 px-3 font-semibold ring-1 ring-line transition-colors aria-pressed:bg-ice aria-pressed:text-ink aria-pressed:ring-ice focus-visible:outline-2 focus-visible:outline-gold';

/**
 * Who plays, then how. The player chooses the format and length; nothing is chosen for them.
 * Two players can play a frame, a match or a tally; three or more, a tournament or a tally. The
 * app works out the rest and says how long it should take.
 */
export function NewGameForm({ me, friends }: { me: Me; friends: Player[] }) {
  const api = useApi();
  const navigate = useNavigate();
  const [picked, setPicked] = useState<string[]>([me.id]);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [bestOf, setBestOf] = useState<BestOf | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const everyone: Player[] = [me, ...friends];
  const toggle = (id: string) => {
    setPicked((current) =>
      current.includes(id) ? current.filter((p) => p !== id) : [...current, id],
    );
    // A different group may suit different formats.
    setChoice(null);
  };
  const choices: Choice[] =
    picked.length === 2
      ? ['frame', 'match', ...formatsFor(2)]
      : picked.length > 2
        ? formatsFor(picked.length)
        : [];
  const lengths = choice === 'match' ? BEST_OF.filter((n) => n > 1) : BEST_OF;
  const needsLength = choice !== null && choice !== 'frame' && choice !== 'tally';
  const length: BestOf | null =
    choice === 'frame' || choice === 'tally'
      ? 1
      : bestOf !== null && (lengths as readonly number[]).includes(bestOf)
        ? bestOf
        : null;
  const ready = choice !== null && length !== null;
  const nameOf = (id: string) =>
    id === me.id ? 'You' : firstName(everyone.find((p) => p.id === id)?.name ?? '');
  const isGame = choice === 'frame' || choice === 'match';

  async function start() {
    if (!ready || choice === null || length === null) return;
    setStarting(true);
    setError('');
    try {
      if (choice === 'frame' || choice === 'match') {
        const game = await api.createGame({
          playerIds: [picked[0]!, picked[1]!],
          bestOf: length,
        });
        void navigate(gamePath(game.id));
      } else {
        const { competition } = await api.createCompetition({
          format: choice,
          playerIds: picked,
          bestOf: length,
        });
        void navigate(competitionPath(competition.id));
      }
    } catch {
      setError('Could not start. Check your connection.');
      setStarting(false);
    }
  }

  return (
    <div>
      <h3 className="text-sm text-mist">Who's playing?</h3>
      <ul className="mt-2 grid grid-cols-4 gap-2">
        {everyone.map((player) => {
          const order = picked.indexOf(player.id);
          return (
            <li key={player.id}>
              <button
                type="button"
                aria-pressed={order >= 0}
                onClick={() => toggle(player.id)}
                className="group relative flex w-full flex-col items-center gap-1.5 py-1 focus-visible:outline-2 focus-visible:outline-gold"
              >
                <span className="relative">
                  <Avatar
                    player={player}
                    className={cx('size-14 text-xl transition-opacity', order < 0 && 'opacity-40')}
                  />
                  {order >= 0 && (
                    <span className="absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center bg-red text-xs font-bold">
                      <Icon name="tick" className="size-3.5" />
                    </span>
                  )}
                </span>
                <span className={cx('w-full truncate text-xs', order < 0 && 'text-mist')}>
                  {player.id === me.id ? 'You' : firstName(player.name)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {friends.length === 0 && (
        <p className="mt-2 text-sm text-mist">Invite a friend from Friends to play them.</p>
      )}

      {choices.length > 0 && (
        <>
          <h3 className="mt-6 text-sm text-mist">What are you playing?</h3>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {choices.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={choice === option}
                onClick={() => setChoice(option)}
                className={choiceClass}
              >
                {option === 'frame'
                  ? 'Single frame'
                  : option === 'match'
                    ? 'Match'
                    : FORMAT_NAMES[option]}
              </button>
            ))}
          </div>
        </>
      )}

      {needsLength && (
        <>
          <h3 className="mt-6 text-sm text-mist">
            {choice === 'match' ? 'Best of' : 'Each match, best of'}
          </h3>
          <div
            className={cx('mt-2 grid gap-2', lengths.length === 4 ? 'grid-cols-4' : 'grid-cols-5')}
          >
            {lengths.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={length === n}
                aria-label={n === 1 ? 'Single frames' : `Best of ${n}`}
                onClick={() => setBestOf(n)}
                className={cx(choiceClass, 'headline text-2xl')}
              >
                {n}
              </button>
            ))}
          </div>
        </>
      )}

      {ready && length !== null && choice !== null && (
        <p className="mt-6 text-sm" role="status">
          {describe(choice, picked.length, length, nameOf(picked[0]!))}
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
        disabled={!ready || starting}
        onClick={() => void start()}
      >
        <Icon name="play" className="size-5 fill-current" />
        {isGame || (choice === null && picked.length <= 2)
          ? 'Start game'
          : choice === 'tally'
            ? 'Start the tally'
            : choice === null
              ? 'Start'
              : 'Make the draw'}
      </Button>
    </div>
  );
}
