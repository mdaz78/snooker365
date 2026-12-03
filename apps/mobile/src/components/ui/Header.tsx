import { useAuth, useProgress } from '@snooker365/client';
import { currentWeek, playPath, weekPath } from '@snooker365/shared';
import { router, usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';
import { cn } from './cn.ts';
import { Text } from './Text.tsx';

function Tab({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={() => !active && router.replace(href)}
    >
      <Text
        className={cn(
          'border-b-2 pb-1 font-sans-extrabold text-lg leading-6 tracking-tight',
          active ? 'border-gold text-ice' : 'border-transparent text-mist',
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** The top of Practice and Play: switch between them, and your initial for Profile. */
export function Header() {
  const { data } = useAuth().useSession();
  const { progress } = useProgress();
  const onPlay = usePathname().startsWith(playPath);
  const initial = data?.user.name.trim().charAt(0).toUpperCase() || '?';

  return (
    <View className="flex-row items-center justify-between">
      <View accessibilityRole="tablist" className="flex-row gap-6">
        <Tab href={weekPath(currentWeek(progress))} label="Practice" active={!onPlay} />
        <Tab href={playPath} label="Play" active={onPlay} />
      </View>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Your profile and stats"
        onPress={() => router.push('/profile')}
        className="size-9 items-center justify-center bg-gold active:scale-95"
      >
        <Text className="font-sans-extrabold text-ink">{initial}</Text>
      </Pressable>
    </View>
  );
}
