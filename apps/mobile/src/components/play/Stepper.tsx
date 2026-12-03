import * as Haptics from 'expo-haptics';
import { Pressable, TextInput, View } from 'react-native';
import { Text } from '../ui/Text.tsx';

/** A number set with − and +, or typed. */
export function Stepper({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const set = (next: number) => onChange(Math.max(0, Math.min(max, next)));
  const step = (sign: string, by: number, name: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${name}`}
      onPress={() => {
        void Haptics.selectionAsync();
        set(value + by);
      }}
      className="size-11 items-center justify-center bg-panel active:scale-95"
    >
      <Text className="font-sans-bold text-2xl">{sign}</Text>
    </Pressable>
  );
  return (
    <View className="flex-row items-center gap-2">
      {step('−', -1, 'one less')}
      <TextInput
        accessibilityLabel={label}
        keyboardType="number-pad"
        returnKeyType="done"
        value={String(value)}
        onChangeText={(text) => set(Number(text.replace(/\D/g, '')) || 0)}
        className="h-11 w-16 text-center font-sans-extrabold text-2xl text-ice"
        style={{ fontVariant: ['tabular-nums'], paddingVertical: 0 }}
      />
      {step('+', 1, 'one more')}
    </View>
  );
}
