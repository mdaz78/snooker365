import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/** A screen's page: navy, inside the safe area, scrolling when it is taller than the phone. */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView className="flex-1 bg-ink">
      <ScrollView contentContainerClassName="grow px-4 pt-5 pb-10">{children}</ScrollView>
    </SafeAreaView>
  );
}
