import { useApi, useAuth, useIsGuest, useLoad } from '@snooker365/client';
import { firstName, friendsPath, playPath } from '@snooker365/shared';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Headline, Text } from '../../components/ui/Text.tsx';

/**
 * A guest player's link, sent by the person who scored their games. Accepting makes those games
 * yours, and makes you friends with whoever sent it.
 */
export function ClaimScreen({ code }: { code: string }) {
  const api = useApi();
  const load = useCallback(() => api.getClaim(code), [api, code]);
  const { data: claim, failed, retry } = useLoad(load);
  const isGuest = useIsGuest();
  const { signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!claim) {
    return (
      <Screen>
        {failed ? (
          <View className="mt-24">
            <Headline className="text-3xl">This link does not work</Headline>
            <Text className="mt-2 text-mist">It may have been used already.</Text>
            <Button variant="secondary" className="mt-6" onPress={() => router.replace(playPath)}>
              Go to Play
            </Button>
          </View>
        ) : (
          <LoadState failed={false} onRetry={retry} />
        )}
      </Screen>
    );
  }

  const { guest, owner, isYours } = claim;

  async function accept() {
    setBusy(true);
    setError('');
    try {
      await api.acceptClaim(code);
      router.replace(playPath);
    } catch {
      setError('Could not take over these games. You may have played against them yourself.');
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View className="flex-1 justify-end pb-6">
        <Entrance>
          <Avatar player={owner} size={80} />
        </Entrance>
        <Entrance index={1}>
          <Headline className="mt-5 text-[40px] leading-[42px]">
            {isYours ? `${guest.name}'s link` : `${owner.name} has been scoring your games`}
          </Headline>
        </Entrance>
        <Text className="mt-3 text-mist">
          {isYours
            ? `Send it to ${firstName(guest.name)}. When they join, it gives them the games you scored for them.`
            : `They added you as ${guest.name}. Take over those games, and you and ${firstName(owner.name)} become friends.`}
        </Text>
        {error !== '' && (
          <Text accessibilityRole="alert" className="mt-3 text-sm text-red">
            {error}
          </Text>
        )}
        {isYours ? (
          <Button
            variant="primary"
            className="mt-10"
            textClassName="text-lg"
            onPress={() => router.replace(friendsPath)}
          >
            Go to Friends
          </Button>
        ) : isGuest ? (
          <Button
            variant="primary"
            className="mt-10"
            textClassName="text-lg"
            disabled={busy}
            onPress={() => {
              // What they did as a guest moves to the account they sign in with.
              setBusy(true);
              signInWithGoogle().then(
                () => setBusy(false),
                () => setBusy(false),
              );
            }}
          >
            Continue with Google
          </Button>
        ) : (
          <Button
            variant="primary"
            className="mt-10"
            textClassName="text-lg"
            disabled={busy}
            onPress={() => void accept()}
          >
            These games are mine
          </Button>
        )}
      </View>
    </Screen>
  );
}
