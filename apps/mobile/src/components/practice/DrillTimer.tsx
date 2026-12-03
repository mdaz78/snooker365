import { useCountdown } from '@snooker365/client';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';
import { View } from 'react-native';
import { IconButton } from '../ui/Button.tsx';
import { colours } from '../ui/colours.ts';
import { Icon } from '../ui/Icon.tsx';
import { Text } from '../ui/Text.tsx';

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** A countdown for the drill, styled like a match clock. The screen stays on while it runs. */
export function DrillTimer({ timerKey, minutes }: { timerKey: string; minutes: number }) {
  const { secondsLeft, running, start, pause, reset } = useCountdown(timerKey, minutes * 60);

  useEffect(() => {
    if (!running) return;
    void activateKeepAwakeAsync('drill-timer');
    return () => void deactivateKeepAwake('drill-timer');
  }, [running]);

  return (
    <View
      accessibilityLabel="Drill timer"
      className="flex-row items-center gap-4 border-l-4 border-gold bg-panel px-4 py-3"
    >
      <View className="flex-1">
        <View className="flex-row items-center gap-1.5">
          <Icon name="timer" size={16} colour={colours.mist} />
          <Text className="text-sm text-mist">{minutes} min</Text>
        </View>
        <Text
          accessibilityRole="timer"
          className="mt-1 font-sans-extrabold text-5xl leading-[52px] tracking-tighter"
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {secondsLeft === 0 ? "Time's up" : clock(secondsLeft)}
        </Text>
      </View>
      <IconButton icon="reset" label="Reset" variant="quiet" onPress={reset} />
      <IconButton
        icon={running ? 'pause' : 'play'}
        label={running ? 'Pause' : 'Start'}
        variant="light"
        size={56}
        iconSize={24}
        onPress={running ? pause : start}
      />
    </View>
  );
}
