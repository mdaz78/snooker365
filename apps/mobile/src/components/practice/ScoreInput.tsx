import type { Score } from '@snooker365/shared';
import * as Haptics from 'expo-haptics';
import { Pressable, TextInput, View } from 'react-native';
import { Choice } from '../ui/Segmented.tsx';
import { colours } from '../ui/colours.ts';
import { Text } from '../ui/Text.tsx';

interface ScoreInputProps {
  score: Score;
  value: number | undefined;
  onChange: (value: number | null) => void;
}

function Stepper({ label, sign, onPress }: { label: string; sign: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      className="size-14 items-center justify-center bg-ink active:scale-95"
    >
      <Text className="font-sans-bold text-3xl leading-9">{sign}</Text>
    </Pressable>
  );
}

export function ScoreInput({ score, value, onChange }: ScoreInputProps) {
  const clamp = (next: number) => Math.max(0, Math.min(score.max, Math.round(next)));

  if (score.type === 'yesNo') {
    return (
      <View>
        <Text className="text-sm text-mist">{score.label}</Text>
        <View className="mt-2 flex-row gap-2">
          {(['Yes', 'Not yet'] as const).map((answer) => {
            const result = answer === 'Yes' ? 1 : 0;
            return (
              <Choice
                key={answer}
                label={answer}
                selected={value === result}
                onPress={() => onChange(result)}
                className="flex-1 bg-ink"
              />
            );
          })}
        </View>
      </View>
    );
  }

  /** The first tap on either button starts counting from zero. */
  const bump = (by: number) => onChange(clamp((value ?? 0) + by));
  const label = `${score.label}${score.type === 'count' ? `, out of ${score.max}` : ''}`;

  return (
    <View>
      <Text className="text-sm text-mist">{label}</Text>
      <View className="mt-2 flex-row items-center gap-3">
        <Stepper label="Subtract one" sign="−" onPress={() => bump(-1)} />
        <TextInput
          accessibilityLabel={label}
          keyboardType="number-pad"
          returnKeyType="done"
          placeholder="–"
          placeholderTextColor={colours.mist}
          value={value === undefined ? '' : String(value)}
          onChangeText={(text) => {
            const digits = text.replace(/\D/g, '');
            onChange(digits === '' ? null : clamp(Number(digits)));
          }}
          className="h-14 min-w-0 flex-1 text-center font-sans-extrabold text-5xl text-ice"
          style={{ fontVariant: ['tabular-nums'], paddingVertical: 0 }}
        />
        <Stepper label="Add one" sign="+" onPress={() => bump(1)} />
      </View>
    </View>
  );
}
