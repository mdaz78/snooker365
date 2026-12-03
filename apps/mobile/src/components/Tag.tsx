import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

/** The gold label that sits on top of a strip, like a TV caption. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <View className="self-start bg-gold px-2.5 py-1">
      <Text className="font-semibold text-sm text-ink">{children}</Text>
    </View>
  );
}
