import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { colours } from './colours.ts';
import { Entrance } from './Entrance.tsx';
import { Icon, type IconName } from './Icon.tsx';
import { Text } from './Text.tsx';

/** The one thing to do next on a screen, as a light strip with a red number block. */
export function PrimaryAction({
  href,
  number,
  detail,
  detailIcon,
  label,
  cta,
  ctaIcon = 'play',
  index = 2,
  accessibilityLabel,
}: {
  href: Href;
  number?: ReactNode;
  detail?: string;
  detailIcon?: IconName;
  label: string;
  cta: string;
  ctaIcon?: IconName;
  /** Its place in the screen's entrance. */
  index?: number;
  accessibilityLabel?: string;
}) {
  return (
    <Entrance index={index}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={accessibilityLabel ?? `${cta}: ${label}`}
        onPress={() => router.push(href)}
        className="flex-row items-stretch bg-ice active:scale-[.98]"
      >
        {number !== undefined && (
          <View className="w-16 items-center justify-center bg-red">
            <Text className="font-sans-extrabold text-3xl leading-9 text-ice">{number}</Text>
          </View>
        )}
        <View className="min-w-0 flex-1 px-4 py-4">
          {detail && (
            <View className="flex-row items-center gap-1.5">
              {detailIcon && <Icon name={detailIcon} size={16} colour={colours.ink} />}
              <Text className="text-sm text-ink/60">{detail}</Text>
            </View>
          )}
          <Text
            numberOfLines={1}
            className="font-sans-bold text-xl leading-7 tracking-tight text-ink"
          >
            {label}
          </Text>
        </View>
        <View className="items-center justify-center pr-4">
          <View className="flex-row items-center gap-1.5 bg-red py-1.5 pr-3 pl-2.5">
            <Icon name={ctaIcon} size={16} colour={colours.ice} filled={ctaIcon === 'play'} />
            <Text className="font-sans-bold text-sm text-ice">{cta}</Text>
          </View>
        </View>
      </Pressable>
    </Entrance>
  );
}
