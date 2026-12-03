import { Pressable, View } from 'react-native';
import { cn } from './cn.ts';
import { Text } from './Text.tsx';

/** Two or three views of the same screen, one at a time. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View accessibilityRole="tablist" className="flex-row bg-panel p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            className={cn('min-h-10 flex-1 items-center justify-center', selected && 'bg-ice')}
          >
            <Text className={cn('font-sans-semibold text-sm', selected ? 'text-ink' : 'text-mist')}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** One choice among several, shown pressed when chosen, as on the web's format pickers. */
export function Choice({
  label,
  selected,
  onPress,
  className,
  textClassName,
  accessibilityLabel,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  className?: string;
  textClassName?: string;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn(
        'min-h-12 items-center justify-center border px-2',
        selected ? 'border-ice bg-ice' : 'border-line',
        className,
      )}
    >
      <Text className={cn('font-sans-semibold', selected ? 'text-ink' : 'text-ice', textClassName)}>
        {label}
      </Text>
    </Pressable>
  );
}
