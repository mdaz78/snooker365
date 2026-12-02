import type { ReactNode } from 'react';
import { Pressable, Text } from 'react-native';

const variants = {
  /** The one main action on a screen. */
  primary: { box: 'bg-red disabled:bg-panel', text: 'font-bold text-ice' },
  /** A second, quieter choice. */
  secondary: { box: 'bg-panel active:bg-line', text: 'font-semibold text-ice' },
} as const;

export function Button({
  variant = 'secondary',
  onPress,
  disabled,
  children,
  className,
}: {
  variant?: keyof typeof variants;
  onPress: () => void;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const style = variants[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-12 flex-row items-center justify-center px-4 active:scale-[.98] ${style.box} ${className ?? ''}`}
    >
      <Text className={`text-base ${style.text} ${disabled ? 'text-mist' : ''}`}>{children}</Text>
    </Pressable>
  );
}
