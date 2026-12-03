import { breakTargetsLine } from '@snooker365/shared';
import * as Haptics from 'expo-haptics';
import { Pressable, TextInput, View } from 'react-native';
import { Text } from '../ui/Text.tsx';

/** The player's highest break, typed or set with one more and one less. */
export function HighestBreakInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const set = (next: number) => onChange(Math.max(0, Math.min(147, Math.round(next) || 0)));
  const step = (sign: string, by: number, label: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        void Haptics.selectionAsync();
        set(value + by);
      }}
      className="size-14 items-center justify-center bg-panel active:scale-95"
    >
      <Text className="font-sans-bold text-3xl">{sign}</Text>
    </Pressable>
  );

  return (
    <View>
      <View className="flex-row items-center gap-3">
        {step('−', -1, 'One less')}
        <TextInput
          accessibilityLabel="Highest break"
          keyboardType="number-pad"
          returnKeyType="done"
          value={String(value)}
          onChangeText={(text) => set(Number(text.replace(/\D/g, '')))}
          className="h-20 flex-1 text-center font-sans-extrabold text-7xl text-ice"
          style={{ fontVariant: ['tabular-nums'], paddingVertical: 0 }}
        />
        {step('+', 1, 'One more')}
      </View>
      <Text className="mt-3 text-center text-mist" accessibilityLiveRegion="polite">
        {breakTargetsLine(value)}
      </Text>
    </View>
  );
}
