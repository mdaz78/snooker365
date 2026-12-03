import { View } from 'react-native';
import { cn } from './cn.ts';
import { Text } from './Text.tsx';

/** How many breaks reached 20, 30 and so on. */
export function Milestones({
  milestones,
}: {
  milestones: readonly { min: number; count: number }[];
}) {
  return (
    <View className="mt-2 flex-row gap-1">
      {milestones.map(({ min, count }) => (
        <View
          key={min}
          accessible
          accessibilityLabel={`${count} of ${min} or more`}
          className="flex-1 items-center bg-panel py-2"
        >
          <Text className="text-xs text-mist">{min}+</Text>
          <Text className={cn('font-sans-extrabold text-xl', count === 0 && 'text-mist')}>
            {count}
          </Text>
        </View>
      ))}
    </View>
  );
}
