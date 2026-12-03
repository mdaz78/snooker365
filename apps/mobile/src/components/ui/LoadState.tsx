import { View } from 'react-native';
import { Button } from './Button.tsx';
import { Text } from './Text.tsx';

/** Shown while something is loading, or when it could not be loaded. Same words as the web. */
export function LoadState({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  if (!failed) {
    return (
      <Text accessibilityRole="progressbar" className="py-24 text-center text-mist">
        Loading…
      </Text>
    );
  }
  return (
    <View accessibilityRole="alert" className="mt-24 border-l-4 border-red bg-panel p-4">
      <Text>Could not load this. Check your connection.</Text>
      <Button variant="light" onPress={onRetry} className="mt-3 self-start">
        Try again
      </Button>
    </View>
  );
}
