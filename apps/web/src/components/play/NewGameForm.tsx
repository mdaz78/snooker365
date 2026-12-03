import {
  BEST_OF,
  choiceName,
  describeChoice,
  firstName,
  formatsFor,
  type BestOf,
  type GameChoice as Choice,
  type GuestPlayer,
  type Me,
  type Player,
  competitionPath,
  gamePath,
} from '@snooker365/shared';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useApi } from '@snooker365/client';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { cx } from '../ui/cx.ts';
import { Icon } from '../ui/icons.tsx';

const choiceClass =
  'min-h-12 px-3 font-semibold ring-1 ring-line transition-colors aria-pressed:bg-ice aria-pressed:text-ink aria-pressed:ring-ice focus-visible:outline-2 focus-visible:outline-gold';

/**
 * Who plays, then how. The player chooses the format and length; nothing is chosen for them.
 * Two players can play a frame, a match or a tally; three or more, a tournament or a tally. The
 * app works out the rest and says how long it should take.
 *
 * Players are you, your friends, and guest players: people without the app, added here by name.
 */
export function NewGameForm({
  me,
  friends,
  guests,
}: {
  me: Me;
  friends: Player[];
  guests: GuestPlayer[];
}) {
  const api = useApi();
  const navigate = useNavigate();
  const [added, setAdded] = useState<GuestPlayer[]>([]);
  const [picked, setPicked] = useState<string[]>([me.id]);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [bestOf, setBestOf] = useState<BestOf | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const everyone: Player[] = [me, ...friends, ...guests, ...added];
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
      <AddGuest
        onAdded={(guest) => {
          setAdded((current) => [...current, guest]);
          toggle(guest.id);
        }}
      />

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
                {choiceName(option)}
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
          {describeChoice(choice, picked.length, length, nameOf(picked[0]!))}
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

/** Adds someone without the app by name, so they can be picked. */
function AddGuest({ onAdded }: { onAdded: (guest: GuestPlayer) => void }) {
  const api = useApi();
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    setError('');
    try {
      onAdded(await api.addGuest(name.trim()));
      setName('');
    } catch {
      setError('Could not add them. Check your connection.');
    }
    setAdding(false);
  }

  return (
    <form onSubmit={(event) => void add(event)} className="mt-3">
      <label htmlFor="guest-name" className="text-sm text-mist">
        Playing someone without the app?
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="guest-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={40}
          autoComplete="off"
          placeholder="Their name"
          className="min-h-12 min-w-0 flex-1 bg-panel px-4 text-ice ring-1 ring-line outline-none placeholder:text-mist/70 focus-visible:ring-2 focus-visible:ring-gold"
        />
        <Button type="submit" disabled={adding || !name.trim()}>
          Add
        </Button>
      </div>
      {error && (
        <p className="mt-2 text-sm text-red" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
