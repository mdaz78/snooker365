import { useAuth } from '@snooker365/client';
import { Link, router, usePathname, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

function Tab({ href, label, active }: { href: Href; label: string; active: boolean }) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={() => router.replace(href)}
    >
      <Text
        className={`border-b-2 pb-1 font-extrabold text-lg tracking-tight ${active ? 'border-gold text-ice' : 'border-transparent text-mist'}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** The top of Practice and Play: switch between them, and your initial for Profile. */
export function Header() {
  const { data } = useAuth().useSession();
  const pathname = usePathname();
  const initial = data?.user.name.trim().charAt(0).toUpperCase() || '?';

  return (
    <View className="flex-row items-center justify-between">
      <View accessibilityRole="tablist" className="flex-row gap-6">
        <Tab href="/" label="Practice" active={pathname !== '/play'} />
        <Tab href="/play" label="Play" active={pathname === '/play'} />
      </View>
      <Link href="/profile" asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Your profile and stats"
          className="size-9 items-center justify-center bg-gold active:scale-95"
        >
          <Text className="font-extrabold text-ink">{initial}</Text>
        </Pressable>
      </Link>
    </View>
  );
}
