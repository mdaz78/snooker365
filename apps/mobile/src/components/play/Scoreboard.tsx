import { firstName, type FrameState, type Pair, type Player } from '@snooker365/shared';
import { View } from 'react-native';
import Animated, { LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { cn } from '../ui/cn.ts';
import { Entrance } from '../ui/Entrance.tsx';
import { Text } from '../ui/Text.tsx';

/**
 * The two players and their scores on a light strip, with frames won in red between them, and a
 * gold bar under whoever is at the table.
 */
export function Scoreboard({
  players,
  frame,
  framesWon,
}: {
  players: Pair<Player>;
  frame: FrameState;
  framesWon: Pair<number>;
}) {
  const live = frame.winner === null;
  const side = (index: 0 | 1) => (
    <View className={cn('min-w-0 flex-1 px-4 pt-3 pb-4', index === 1 && 'items-end')}>
      <Text numberOfLines={1} className="font-sans-semibold text-sm text-ink">
        {firstName(players[index].name)}
      </Text>
      <Text
        accessibilityLabel={`${players[index].name}: ${frame.scores[index]}${live && frame.striker === index ? ', at the table' : ''}`}
        className="mt-1 font-sans-extrabold text-[64px] leading-[68px] tracking-tighter text-ink"
        style={{ fontVariant: ['tabular-nums'] }}
      >
        {frame.scores[index]}
      </Text>
    </View>
  );

  return (
    <Entrance>
      <View accessibilityLabel="Score" className="flex-row bg-ice">
        {side(0)}
        <View className="items-center justify-center bg-red px-3">
          <Text
            accessibilityLabel={`Frames ${framesWon.join(' to ')}`}
            className="font-sans-extrabold text-2xl tracking-tight"
          >
            {framesWon[0]}–{framesWon[1]}
          </Text>
          <Text className="text-[11px] opacity-80">frames</Text>
        </View>
        {side(1)}
      </View>
      <View className={cn('h-1 flex-row bg-panel', frame.striker === 1 && 'justify-end')}>
        {live && (
          <Animated.View
            layout={LinearTransition.duration(300).reduceMotion(ReduceMotion.System)}
            className="h-full w-[42%] bg-gold"
          />
        )}
      </View>
    </Entrance>
  );
}
