import { Children, type ReactNode } from 'react';
import { View } from 'react-native';
import { cn } from './cn.ts';
import { colours } from './colours.ts';
import { Icon, type IconName } from './Icon.tsx';
import { Text } from './Text.tsx';

/** Big numbers with small labels, side by side between two rules. */
export function StatRow({ children, className }: { children: ReactNode; className?: string }) {
  const items = Children.toArray(children);
  return (
    <View className={cn('flex-row border-y border-line', className)}>
      {items.map((child, index) => (
        <View key={index} className={cn('flex-1 py-3.5', index > 0 && 'border-l border-line pl-4')}>
          {child}
        </View>
      ))}
    </View>
  );
}

export function Stat({
  label,
  value,
  icon,
  accent = false,
}: {
  label: string;
  value: ReactNode;
  icon?: IconName;
  /** Gold, for the number that matters most. */
  accent?: boolean;
}) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`}>
      <View className="flex-row items-center gap-1.5">
        {icon && <Icon name={icon} size={16} colour={colours.mist} />}
        <Text className="text-sm text-mist">{label}</Text>
      </View>
      <Text
        className={cn(
          'mt-0.5 font-sans-extrabold text-4xl leading-10 tracking-tighter',
          accent && 'text-gold',
        )}
      >
        {value}
      </Text>
    </View>
  );
}
