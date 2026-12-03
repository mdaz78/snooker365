import type { ReactNode } from 'react';
import { View } from 'react-native';
import { colours } from './colours.ts';
import { Icon, type IconName } from './Icon.tsx';
import { Text } from './Text.tsx';

/** The gold label that sits on top of a strip, like a TV caption. */
export function Tag({ children, icon }: { children: ReactNode; icon?: IconName }) {
  return (
    <View className="flex-row items-center gap-1.5 self-start bg-gold px-2.5 py-1">
      <Text className="font-sans-semibold text-sm text-ink">{children}</Text>
      {icon && <Icon name={icon} size={16} colour={colours.ink} />}
    </View>
  );
}
