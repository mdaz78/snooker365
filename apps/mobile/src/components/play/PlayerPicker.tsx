import { firstName, type Player } from '@snooker365/shared';
import { Pressable, View } from 'react-native';
import { Avatar } from '../ui/Avatar.tsx';
import { cn } from '../ui/cn.ts';
import { colours } from '../ui/colours.ts';
import { Icon } from '../ui/Icon.tsx';
import { Text } from '../ui/Text.tsx';

/** Faces to tap, four to a row. Picked faces are bright with a tick; the rest are dimmed. */
export function PlayerPicker({
  players,
  picked,
  onToggle,
  nameOf = (player) => firstName(player.name),
}: {
  players: Player[];
  picked: readonly string[];
  onToggle: (id: string) => void;
  nameOf?: (player: Player) => string;
}) {
  return (
    <View className="mt-2 flex-row flex-wrap">
      {players.map((player) => {
        const on = picked.includes(player.id);
        return (
          <Pressable
            key={player.id}
            accessibilityRole="button"
            accessibilityLabel={nameOf(player)}
            accessibilityState={{ selected: on }}
            onPress={() => onToggle(player.id)}
            className="w-1/4 items-center gap-1.5 py-1"
          >
            <View>
              <Avatar player={player} size={56} dim={!on} />
              {on && (
                <View className="absolute -right-1.5 -bottom-1.5 size-5 items-center justify-center bg-red">
                  <Icon name="tick" size={14} colour={colours.ice} />
                </View>
              )}
            </View>
            <Text numberOfLines={1} className={cn('text-xs', !on && 'text-mist')}>
              {nameOf(player)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
