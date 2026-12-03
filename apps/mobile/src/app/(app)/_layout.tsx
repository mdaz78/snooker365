import { ProgressProvider, useNeedsOnboarding } from '@snooker365/client';
import { Stack } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LiveGameBar } from '../../components/play/LiveGameBar.tsx';
import { SaveBanner } from '../../components/SaveBanner.tsx';
import { colours } from '../../components/ui/colours.ts';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { OnboardingScreen } from '../../screens/OnboardingScreen.tsx';

function Loading(props: { failed: boolean; onRetry: () => void }) {
  return (
    <Screen>
      <LoadState {...props} />
    </Screen>
  );
}

/** Shown over every screen while a change has not been saved. */
function SaveBannerOverlay() {
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      className="absolute right-4 left-4"
      style={{ top: insets.top + 8 }}
    >
      <SaveBanner />
    </View>
  );
}

/** Everything behind sign-in shares the player's progress, as on the web. */
export default function SignedInLayout() {
  return (
    <ProgressProvider loading={Loading}>
      <Onboarded />
    </ProgressProvider>
  );
}

/**
 * Onboarding comes first, once. The screens below wait behind it, so a link that opened the app,
 * such as an invite, still shows afterwards.
 */
function Onboarded() {
  if (useNeedsOnboarding()) return <OnboardingScreen />;
  return (
    <View className="flex-1 bg-ink">
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colours.ink } }}>
        {/* Practice and Play swap in place, like tabs. */}
        <Stack.Screen name="weeks/[week]/index" options={{ animation: 'none' }} />
        <Stack.Screen name="play/index" options={{ animation: 'none' }} />
      </Stack>
      <LiveGameBar />
      <SaveBannerOverlay />
    </View>
  );
}
