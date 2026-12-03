import { useApi } from '@snooker365/client';
import {
  BEST_OF,
  choiceName,
  competitionPath,
  describeChoice,
  firstName,
  formatsFor,
  gamePath,
  type BestOf,
  type GameChoice,
  type GuestPlayer,
  type Me,
  type Player,
} from '@snooker365/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Button } from '../ui/Button.tsx';
import { cn } from '../ui/cn.ts';
import { colours } from '../ui/colours.ts';
import { Choice } from '../ui/Segmented.tsx';
import { Text } from '../ui/Text.tsx';
import { PlayerPicker } from './PlayerPicker.tsx';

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
  onStarted,
}: {
  me: Me;
  friends: Player[];
  guests: GuestPlayer[];
  onStarted: () => void;
}) {
  const api = useApi();
  const [added, setAdded] = useState<GuestPlayer[]>([]);
  const [picked, setPicked] = useState<string[]>([me.id]);
  const [choice, setChoice] = useState<GameChoice | null>(null);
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
  const choices: GameChoice[] =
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
  const nameOf = (id: string) =>
    id === me.id ? 'You' : firstName(everyone.find((p) => p.id === id)?.name ?? '');
  const isGame = choice === 'frame' || choice === 'match';

  async function start() {
    if (choice === null || length === null) return;
    setStarting(true);
    setError('');
    try {
      if (choice === 'frame' || choice === 'match') {
        const game = await api.createGame({ playerIds: [picked[0]!, picked[1]!], bestOf: length });
        onStarted();
        router.push(gamePath(game.id));
      } else {
        const { competition } = await api.createCompetition({
          format: choice,
          playerIds: picked,
          bestOf: length,
        });
        onStarted();
        router.push(competitionPath(competition.id));
      }
    } catch {
      setError('Could not start. Check your connection.');
      setStarting(false);
    }
  }

  return (
    <View>
      <Text className="text-sm text-mist">Who's playing?</Text>
      <PlayerPicker
        players={everyone}
        picked={picked}
        onToggle={toggle}
        nameOf={(player) => (player.id === me.id ? 'You' : firstName(player.name))}
      />
      <AddGuest
        onAdded={(guest) => {
          setAdded((current) => [...current, guest]);
          toggle(guest.id);
        }}
      />

      {choices.length > 0 && (
        <>
          <Text className="mt-6 text-sm text-mist">What are you playing?</Text>
          <View className="mt-2 flex-row flex-wrap gap-2">
            {choices.map((option) => (
              <Choice
                key={option}
                label={choiceName(option)}
                selected={choice === option}
                onPress={() => setChoice(option)}
                className="w-[48.5%]"
              />
            ))}
          </View>
        </>
      )}

      {needsLength && (
        <>
          <Text className="mt-6 text-sm text-mist">
            {choice === 'match' ? 'Best of' : 'Each match, best of'}
          </Text>
          <View className="mt-2 flex-row gap-2">
            {lengths.map((n) => (
              <Choice
                key={n}
                label={String(n)}
                accessibilityLabel={n === 1 ? 'Single frames' : `Best of ${n}`}
                selected={length === n}
                onPress={() => setBestOf(n)}
                className="flex-1"
                textClassName="font-sans-extrabold text-2xl"
              />
            ))}
          </View>
        </>
      )}

      {choice !== null && length !== null && (
        <Text accessibilityLiveRegion="polite" className="mt-6 text-sm">
          {describeChoice(choice, picked.length, length, nameOf(picked[0]!))}
        </Text>
      )}
      {error !== '' && (
        <Text accessibilityRole="alert" className="mt-3 text-sm text-red">
          {error}
        </Text>
      )}

      <Button
        variant="primary"
        className={cn('mt-6')}
        textClassName="text-lg"
        icon="play"
        disabled={choice === null || length === null || starting}
        onPress={() => void start()}
      >
        {isGame || (choice === null && picked.length <= 2)
          ? 'Start game'
          : choice === 'tally'
            ? 'Start the tally'
            : choice === null
              ? 'Start'
              : 'Make the draw'}
      </Button>
    </View>
  );
}

/** Adds someone without the app by name, so they can be picked. */
function AddGuest({ onAdded }: { onAdded: (guest: GuestPlayer) => void }) {
  const api = useApi();
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  async function add() {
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
    <View className="mt-3">
      <Text className="text-sm text-mist">Playing someone without the app?</Text>
      <View className="mt-1.5 flex-row gap-2">
        <TextInput
          accessibilityLabel="Playing someone without the app?"
          placeholder="Their name"
          placeholderTextColor={colours.mist}
          value={name}
          onChangeText={setName}
          maxLength={40}
          autoCorrect={false}
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={() => void add()}
          className="min-h-12 flex-1 border border-line bg-panel px-4 font-sans text-[15px] text-ice"
        />
        <Button disabled={adding || !name.trim()} onPress={() => void add()}>
          Add
        </Button>
      </View>
      {error !== '' && (
        <Text accessibilityRole="alert" className="mt-2 text-sm text-red">
          {error}
        </Text>
      )}
    </View>
  );
}
