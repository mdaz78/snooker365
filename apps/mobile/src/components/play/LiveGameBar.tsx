import { useApi, useAuth, useLoad } from '@snooker365/client';
import { firstName, gamePath, playPath } from '@snooker365/shared';
import { router, usePathname } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { ReduceMotion, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../ui/Icon.tsx';
import { Text } from '../ui/Text.tsx';

/**
 * A strip at the bottom of every other screen while you are in or scoring a live game, so
 * leaving the scoreboard never loses it.
 */
export function LiveGameBar() {
  const api = useApi();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const me = useAuth().useSession().data?.user.id;
  const onGame = pathname.startsWith(`${playPath}/games/`);
  // Checked again on every change of screen; not needed on the scoreboard itself.
  const load = useCallback(
    () => (pathname.startsWith(`${playPath}/games/`) ? Promise.resolve(null) : api.listGames()),
    [api, pathname],
  );
  const { data } = useLoad(load);
  const game = data?.live.find((g) => g.players.some((p) => p.id === me));
  if (onGame || !game) return null;

  const summary = `${firstName(game.players[0].name)} ${game.frameScores[0]}, ${firstName(game.players[1].name)} ${game.frameScores[1]}`;
  return (
    <Animated.View
      entering={SlideInDown.duration(300).reduceMotion(ReduceMotion.System)}
      className="absolute right-0 bottom-0 left-0"
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${summary}. Back to the game`}
        onPress={() => router.push(gamePath(game.id))}
        className="flex-row items-center gap-3 bg-red px-4 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <Icon name="live" />
        <Text numberOfLines={1} className="min-w-0 flex-1 font-sans-semibold">
          {summary}
        </Text>
        <View className="flex-row items-center gap-1">
          <Text className="font-sans-semibold text-sm">Back to the game</Text>
          <Icon name="next" size={16} />
        </View>
      </Pressable>
    </Animated.View>
  );
}
