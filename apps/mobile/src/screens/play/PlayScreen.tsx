import { useApi, useLoad } from '@snooker365/client';
import {
  FORMAT_NAMES,
  competitionPath,
  firstName,
  friendsPath,
  gamePath,
  type CompetitionSummary,
  type GameSummary,
  type Player,
} from '@snooker365/shared';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { GameList } from '../../components/play/GameList.tsx';
import { NewGameForm } from '../../components/play/NewGameForm.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { cn } from '../../components/ui/cn.ts';
import { colours } from '../../components/ui/colours.ts';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { Header } from '../../components/ui/Header.tsx';
import { Icon } from '../../components/ui/Icon.tsx';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Sheet } from '../../components/ui/Sheet.tsx';
import { Headline, Text } from '../../components/ui/Text.tsx';
import { useFocusRefresh } from '../../lib/use-focus-refresh.ts';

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
  // Coming back from a game or a tournament shows its latest result.
  useFocusRefresh(retry);
  const [starting, setStarting] = useState(false);

  return (
    <Screen>
      <Header />
      <Entrance>
        <Headline className="mt-7 text-[40px] leading-[42px]">Play</Headline>
      </Entrance>
      {!data ? (
        <LoadState failed={failed} onRetry={retry} />
      ) : (
        <>
          <LiveGames games={data[2].live} />
          <Entrance index={1} className="mt-5">
            {data[1].length === 0 && (
              <Text className="mb-5 text-mist">
                Score a game with anyone: add players by name. Friends with the app can also watch
                live.
              </Text>
            )}
            <Button
              variant="primary"
              icon="play"
              className="py-4"
              textClassName="text-lg"
              onPress={() => setStarting(true)}
            >
              New game
            </Button>
            {data[1].length === 0 && (
              <Button
                variant="quiet"
                className="mt-5 self-center"
                onPress={() => router.push(friendsPath)}
              >
                Invite a friend
              </Button>
            )}
          </Entrance>
          <Competitions competitions={data[3]} />
          <GameList title="Recent" games={data[2].recent} me={data[0].id} />
          <Friends friends={data[1]} />
          <Sheet open={starting} onClose={() => setStarting(false)} title="New game">
            <NewGameForm
              me={data[0]}
              friends={data[1]}
              guests={data[4]}
              onStarted={() => setStarting(false)}
            />
          </Sheet>
        </>
      )}
    </Screen>
  );
}

function LiveGames({ games }: { games: GameSummary[] }) {
  if (games.length === 0) return null;
  return (
    <View className="mt-6 gap-2">
      <View className="flex-row items-center gap-1.5">
        <Icon name="live" size={16} colour={colours.red} />
        <Text accessibilityRole="header" className="text-sm text-mist">
          Live now
        </Text>
      </View>
      {games.map((game) => (
        <Pressable
          key={game.id}
          accessibilityRole="link"
          accessibilityLabel={`${game.players[0].name} ${game.frameScores[0]}, ${game.players[1].name} ${game.frameScores[1]}, frames ${game.framesWon.join(' to ')}`}
          onPress={() => router.push(gamePath(game.id))}
          className="flex-row items-center bg-ice active:scale-[.98]"
        >
          <Text numberOfLines={1} className="flex-1 px-3 py-3 font-sans-semibold text-ink">
            {firstName(game.players[0].name)}{' '}
            <Text className="font-sans-extrabold text-xl text-ink">{game.frameScores[0]}</Text>
          </Text>
          <View className="self-stretch justify-center bg-red px-2.5">
            <Text className="font-sans-bold text-sm">{game.framesWon.join('–')}</Text>
          </View>
          <Text
            numberOfLines={1}
            className="flex-1 px-3 py-3 text-right font-sans-semibold text-ink"
          >
            <Text className="font-sans-extrabold text-xl text-ink">{game.frameScores[1]}</Text>{' '}
            {firstName(game.players[1].name)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function Friends({ friends }: { friends: Player[] }) {
  if (friends.length === 0) return null;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Friends"
      onPress={() => router.push(friendsPath)}
      className="mt-8 min-h-12 flex-row items-center justify-between gap-3 border-y border-line py-3"
    >
      <View className="flex-row items-center gap-3">
        <Icon name="friends" colour={colours.mist} />
        <Text>Friends</Text>
        <View className="flex-row">
          {friends.slice(0, 4).map((friend, index) => (
            <View key={friend.id} className={cn('border-2 border-ink', index > 0 && '-ml-1.5')}>
              <Avatar player={friend} size={24} />
            </View>
          ))}
        </View>
      </View>
      <Icon name="next" size={16} colour={colours.mist} />
    </Pressable>
  );
}

function Competitions({ competitions }: { competitions: CompetitionSummary[] }) {
  if (competitions.length === 0) return null;
  return (
    <View className="mt-8">
      <Text accessibilityRole="header" className="text-sm text-mist">
        Tournaments and tallies
      </Text>
      <View className="mt-2 border-y border-line">
        {competitions.map((competition, index) => (
          <Pressable
            key={competition.id}
            accessibilityRole="link"
            accessibilityLabel={`${FORMAT_NAMES[competition.format]}${competition.finished ? ', finished' : ''}`}
            onPress={() => router.push(competitionPath(competition.id))}
            className={cn(
              'min-h-14 flex-row items-center gap-3 py-3',
              index > 0 && 'border-t border-line',
            )}
          >
            <Icon
              name={competition.finished ? 'trophy' : 'live'}
              colour={competition.finished ? colours.gold : colours.red}
            />
            <View className="min-w-0 flex-1">
              <Text numberOfLines={1} className="font-sans-semibold">
                {FORMAT_NAMES[competition.format]}
              </Text>
              <Text numberOfLines={1} className="text-sm text-mist">
                {competition.players.map((p) => firstName(p.name)).join(', ')}
              </Text>
            </View>
            <Icon name="next" size={16} colour={colours.mist} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
