import { ProgressProvider } from '@snooker365/client';
import { Stack } from 'expo-router';
import { LoadState } from '../../components/LoadState.tsx';
import { Screen } from '../../components/Screen.tsx';

function Loading(props: { failed: boolean; onRetry: () => void }) {
  return (
    <Screen>
      <LoadState {...props} />
    </Screen>
  );
}

/** Everything behind sign-in shares the player's progress, as on the web. */
export default function SignedInLayout() {
  return (
    <ProgressProvider loading={Loading}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0a1630' } }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="play" options={{ animation: 'none' }} />
      </Stack>
    </ProgressProvider>
  );
}
