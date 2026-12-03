import '../global.css';
import { ApiProvider, AuthProvider, PlatformProvider, useAuth } from '@snooker365/client';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadState } from '../components/ui/LoadState.tsx';
import { Screen } from '../components/ui/Screen.tsx';
import { api } from '../lib/api.ts';
import { authClient } from '../lib/auth-client.ts';
import { fonts } from '../lib/fonts.ts';
import { phonePlatform } from '../lib/platform.ts';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, failed] = useFonts(fonts);
  const ready = loaded || !!failed;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <PlatformProvider platform={phonePlatform}>
        <AuthProvider auth={authClient}>
          <ApiProvider api={api}>
            <StatusBar style="light" />
            <Routes />
          </ApiProvider>
        </AuthProvider>
      </PlatformProvider>
    </SafeAreaProvider>
  );
}

/** Signed-in players see the app; anyone else sees sign-in. */
function Routes() {
  const { data, isPending, error, refetch } = useAuth().useSession();
  if (isPending || (error && !data)) {
    return (
      <Screen>
        <LoadState failed={!isPending} onRetry={() => void refetch()} />
      </Screen>
    );
  }
  const signedIn = !!data;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0a1630' } }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}
