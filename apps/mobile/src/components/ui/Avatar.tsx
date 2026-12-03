import { initialOf, type Player } from '@snooker365/shared';
import { Image, View } from 'react-native';
import { cn } from './cn.ts';
import { Text } from './Text.tsx';

/** A player's picture, or their initial on gold. `size` is in points. */
export function Avatar({
  player,
  size = 40,
  dim = false,
}: {
  player: Player;
  size?: number;
  dim?: boolean;
}) {
  const box = { width: size, height: size, opacity: dim ? 0.4 : 1 };
  if (player.image) {
    return <Image source={{ uri: player.image }} style={box} accessibilityIgnoresInvertColors />;
  }
  return (
    <View style={box} className="items-center justify-center bg-gold">
      <Text
        className={cn('font-sans-extrabold text-ink')}
        style={{ fontSize: size * 0.4, lineHeight: size * 0.5 }}
      >
        {initialOf(player.name)}
      </Text>
    </View>
  );
}
