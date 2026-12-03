import { useAuth } from '@snooker365/client';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../components/ui/Button.tsx';
import { Screen } from '../components/ui/Screen.tsx';
import { Tag } from '../components/ui/Tag.tsx';
import { Headline, Text } from '../components/ui/Text.tsx';

export default function SignInScreen() {
  const { signInWithGoogle, signInAsGuest } = useAuth();
  const [leaving, setLeaving] = useState(false);

  return (
    <Screen>
      <View className="flex-1 justify-end pb-6">
        <Tag>52 weeks to a century</Tag>
        <View className="border-l-4 border-gold bg-panel px-4 py-5">
          <Headline className="text-6xl leading-[62px]">Snooker 365</Headline>
        </View>
        <Text className="mt-6 text-lg">
          A 52-week training programme that takes you from a 15 to 20 break towards a century, in
          three sessions a week.
        </Text>
        <Text className="mt-2 text-mist">Sign in to keep your progress on any device.</Text>
        <Button
          variant="primary"
          className="mt-10"
          textClassName="text-lg"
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
        <Button
          variant="quiet"
          className="mt-6 self-center"
          disabled={leaving}
          onPress={() => {
            setLeaving(true);
            signInAsGuest().then(
              () => setLeaving(false),
              () => setLeaving(false),
            );
          }}
        >
          Try it first, without an account
        </Button>
      </View>
    </Screen>
  );
}
