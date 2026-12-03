import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { cn } from './cn.ts';
import { colours } from './colours.ts';
import { Icon, type IconName } from './Icon.tsx';
import { Text } from './Text.tsx';

const variants = {
  /** The one main action on a screen. */
  primary: { box: 'bg-red', text: 'font-sans-bold text-ice', icon: colours.ice },
  /** A second, quieter choice. */
  secondary: {
    box: 'bg-panel active:bg-line',
    text: 'font-sans-semibold text-ice',
    icon: colours.ice,
  },
  /** Light on dark, for an action inside a strip. */
  light: { box: 'bg-ice', text: 'font-sans-bold text-ink', icon: colours.ink },
  /** Text only. */
  quiet: { box: '', text: 'text-mist underline', icon: colours.mist },
} as const;

export type ButtonVariant = keyof typeof variants;

export interface ButtonProps {
  variant?: ButtonVariant;
  onPress: () => void;
  disabled?: boolean;
  icon?: IconName;
  /** Puts the icon after the words, as for "Next drill". */
  iconAfter?: boolean;
  children: ReactNode;
  className?: string;
  textClassName?: string;
  accessibilityLabel?: string;
}

export function Button({
  variant = 'secondary',
  onPress,
  disabled,
  icon,
  iconAfter,
  children,
  className,
  textClassName,
  accessibilityLabel,
}: ButtonProps) {
  const style = variants[variant];
  const glyph = icon && (
    <Icon
      name={icon}
      size={20}
      colour={disabled ? colours.mist : style.icon}
      filled={icon === 'play'}
    />
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        'flex-row items-center justify-center gap-2 active:scale-[.98]',
        variant !== 'quiet' && 'min-h-12 px-4',
        style.box,
        disabled && variant !== 'quiet' && 'bg-panel',
        className,
      )}
    >
      {!iconAfter && glyph}
      <Text className={cn('text-base', style.text, disabled && 'text-mist', textClassName)}>
        {children}
      </Text>
      {iconAfter && glyph}
    </Pressable>
  );
}

/** A square button that is only an icon. The label is read out. */
export function IconButton({
  icon,
  label,
  onPress,
  variant = 'secondary',
  size = 48,
  iconSize = 20,
  disabled,
  className,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: number;
  iconSize?: number;
  disabled?: boolean;
  className?: string;
}) {
  const style = variants[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{ width: size, height: size }}
      className={cn('items-center justify-center active:scale-95', style.box, className)}
    >
      <View>
        <Icon
          name={icon}
          size={iconSize}
          colour={disabled ? colours.mist : style.icon}
          filled={icon === 'play' || icon === 'pause'}
        />
      </View>
    </Pressable>
  );
}
