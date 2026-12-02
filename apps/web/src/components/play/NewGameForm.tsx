import {
  BEST_OF,
  firstName,
  framesToWin,
  type BestOf,
  type Me,
  type Player,
} from '@snooker365/shared';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { gamePath } from '../../paths.ts';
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

type Format = 'frame' | 'match';

const choice =
  'min-h-12 px-3 font-semibold ring-1 ring-line transition-colors aria-pressed:bg-ice aria-pressed:text-ink aria-pressed:ring-ice focus-visible:outline-2 focus-visible:outline-gold';

/**
 * Who plays, then how. The player chooses the format and length; nothing is chosen for them.
 * The app works out the rest and says how long it should take.
 */
export function NewGameForm({ me, friends }: { me: Me; friends: Player[] }) {
  const api = useApi();
  const navigate = useNavigate();
  const [picked, setPicked] = useState<string[]>([me.id]);
  const [format, setFormat] = useState<Format | null>(null);
  const [bestOf, setBestOf] = useState<BestOf | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const everyone: Player[] = [me, ...friends];
  const toggle = (id: string) =>
    setPicked((current) =>
      current.includes(id) ? current.filter((p) => p !== id) : [...current, id],
    );
  const length: BestOf | null = format === 'frame' ? 1 : format === 'match' ? bestOf : null;
  const ready = picked.length === 2 && length !== null;
  const nameOf = (id: string) =>
    id === me.id ? 'You' : firstName(everyone.find((p) => p.id === id)?.name ?? '');

  async function start() {
    if (!ready || length === null) return;
    setStarting(true);
    setError('');
    try {
      const game = await api.createGame({ playerIds: [picked[0]!, picked[1]!], bestOf: length });
      void navigate(gamePath(game.id));
    } catch {
      setError('Could not start the game. Check your connection.');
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

      {picked.length === 2 && (
        <>
          <h3 className="mt-6 text-sm text-mist">What are you playing?</h3>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={format === 'frame'}
              onClick={() => setFormat('frame')}
              className={choice}
            >
              Single frame
            </button>
            <button
              type="button"
              aria-pressed={format === 'match'}
              onClick={() => setFormat('match')}
              className={choice}
            >
              Match
            </button>
          </div>
        </>
      )}

      {picked.length === 2 && format === 'match' && (
        <>
          <h3 className="mt-6 text-sm text-mist">Best of</h3>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {BEST_OF.filter((n) => n > 1).map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={bestOf === n}
                aria-label={`Best of ${n}`}
                onClick={() => setBestOf(n)}
                className={cx(choice, 'headline text-2xl')}
              >
                {n}
              </button>
            ))}
          </div>
        </>
      )}

      {picked.length > 2 && <p className="mt-6 text-sm text-mist">Pick two players for a game.</p>}

      {ready && length !== null && (
        <p className="mt-6 text-sm" role="status">
          {nameOf(picked[0]!)} to break.{' '}
          {length === 1
            ? `About ${duration(MINUTES_PER_FRAME)}.`
            : `First to ${framesToWin(length)} frames, about ${durationRange(framesToWin(length) * MINUTES_PER_FRAME, length * MINUTES_PER_FRAME)}.`}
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
        Start game
      </Button>
    </div>
  );
}
