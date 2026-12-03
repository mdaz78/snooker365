import { firstName, gamePath, type GameSummary } from '@snooker365/shared';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { cn } from '../ui/cn.ts';
import { Text } from '../ui/Text.tsx';

/** Finished games, each leading to its scoreboard, told from `me`'s side. */
export function GameList({
  title,
  games,
  me,
}: {
  title: string;
  games: GameSummary[];
  me: string;
}) {
  if (games.length === 0) return null;
  return (
    <View accessibilityLabel={title} className="mt-8">
      <Text accessibilityRole="header" className="text-sm text-mist">
        {title}
      </Text>
      <View className="mt-2 border-y border-line">
        {games.map((game, index) => {
          const mySide = game.players.findIndex((p) => p.id === me);
          const won = game.winner !== null && game.winner === mySide;
          const opponent = mySide >= 0 ? game.players[mySide === 0 ? 1 : 0] : null;
          const heading =
            game.winner === null
              ? 'Unfinished'
              : opponent
                ? `${won ? 'Won against' : 'Lost to'} ${firstName(opponent.name)}`
                : `${firstName(game.players[game.winner].name)} won`;
          const length = game.bestOf === 1 ? 'Single frame' : `Best of ${game.bestOf}`;
          const score = game.bestOf === 1 ? game.frameScores.join('–') : game.framesWon.join('–');
          return (
            <Pressable
              key={game.id}
              accessibilityRole="link"
              accessibilityLabel={`${heading}, ${length}, ${score}`}
              onPress={() => router.push(gamePath(game.id))}
              className={cn(
                'min-h-14 flex-row items-center gap-3 py-3',
                index > 0 && 'border-t border-line',
              )}
            >
              <View className={cn('h-8 w-1', won ? 'bg-gold' : 'bg-line')} />
              <View className="min-w-0 flex-1">
                <Text numberOfLines={1} className="font-sans-semibold">
                  {heading}
                </Text>
                <Text className="text-sm text-mist">{length}</Text>
              </View>
              <Text className="font-sans-extrabold text-xl tracking-tight">{score}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
