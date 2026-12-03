import { router, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { cn } from './cn.ts';
import { colours } from './colours.ts';
import { Icon, type IconName } from './Icon.tsx';
import { Text } from './Text.tsx';

/** A quiet list between rules. Rows are separated by lines. */
export function List({ children, className }: { children: ReactNode; className?: string }) {
  return <View className={cn('border-y border-line', className)}>{children}</View>;
}

/** A row that opens another screen. */
export function LinkRow({
  href,
  icon,
  children,
  last = true,
}: {
  href: Href;
  icon?: IconName;
  children: string;
  /** Rows after the first draw a line above themselves; pass false for all but the last. */
  last?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push(href)}
      className={cn(
        'min-h-12 flex-row items-center justify-between gap-3 py-3',
        !last && 'border-b border-line',
      )}
    >
      <View className="flex-row items-center gap-3">
        {icon && <Icon name={icon} colour={colours.mist} />}
        <Text>{children}</Text>
      </View>
      <Icon name="next" size={16} colour={colours.mist} />
    </Pressable>
  );
}

/** Something folded away until it is wanted. */
export function Disclosure({
  summary,
  children,
  defaultOpen = false,
  className,
}: {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <View className={cn('border-b border-line', className)}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        className="min-h-12 flex-row items-center justify-between gap-3 py-3"
      >
        <View className="flex-1">
          {typeof summary === 'string' ? <Text>{summary}</Text> : summary}
        </View>
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <Icon name="down" size={16} colour={colours.mist} />
        </View>
      </Pressable>
      {open && <View className="pb-4">{children}</View>}
    </View>
  );
}
