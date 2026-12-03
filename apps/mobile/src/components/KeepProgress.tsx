import { useAuth } from '@snooker365/client';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { Button } from './ui/Button.tsx';
import { Text } from './ui/Text.tsx';

/**
 * Asks someone trying the app as a guest to sign in. Everything they have done moves to their
 * account, so nothing is lost. `children` says what signing in gives them here.
 */
export function KeepProgress({ children }: { children: ReactNode }) {
  const { signInWithGoogle } = useAuth();
  const [leaving, setLeaving] = useState(false);

  return (
    <View className="border-l-4 border-gold bg-panel p-4">
      <Text accessibilityRole="header" className="font-sans-bold">
        You're trying it as a guest
      </Text>
      <Text className="mt-1 text-sm text-mist">{children}</Text>
      <Button
        variant="primary"
        className="mt-4"
        disabled={leaving}
        onPress={() => {
          setLeaving(true);
          signInWithGoogle().then(
            () => setLeaving(false),
            () => setLeaving(false),
          );
        }}
      >
        Continue with Google
      </Button>
    </View>
  );
}
