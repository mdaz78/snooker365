import { useAuth, useProgress } from '@snooker365/client';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { Button } from './ui/Button.tsx';
import { Text } from './ui/Text.tsx';

function Banner({ children, action }: { children: string; action?: ReactNode }) {
  return (
    <Animated.View
      entering={FadeIn.reduceMotion(ReduceMotion.System)}
      accessibilityRole="alert"
      className="mb-5 flex-row items-center gap-4 border-l-4 border-red bg-panel px-4 py-3"
    >
      <Text className="flex-1">{children}</Text>
      {action}
    </Animated.View>
  );
}

/** Appears only when something the player entered has not been saved. Same words as the web. */
export function SaveBanner() {
  const { saveStatus, retrySave } = useProgress();
  const { signInWithGoogle } = useAuth();

  if (saveStatus === 'offline') {
    return (
      <Banner
        action={
          <Button variant="light" onPress={retrySave}>
            Save again
          </Button>
        }
      >
        Not saved yet. Keep the app open.
      </Banner>
    );
  }
  if (saveStatus === 'signed-out') {
    return (
      <Banner
        action={
          <Button variant="light" onPress={() => void signInWithGoogle()}>
            Sign in again
          </Button>
        }
      >
        You were signed out, so your latest changes were not saved. Sign in, then enter them again.
      </Banner>
    );
  }
  if (saveStatus === 'rejected') {
    return (
      <Banner>A change could not be saved. Close and reopen the app to see what is stored.</Banner>
    );
  }
  return <View />;
}
