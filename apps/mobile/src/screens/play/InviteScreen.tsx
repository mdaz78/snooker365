import { useApi, useAuth, useIsGuest, useLoad } from '@snooker365/client';
import { friendsPath, playPath } from '@snooker365/shared';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Headline, Text } from '../../components/ui/Text.tsx';

/** Someone's invite link, opened after signing in. Accepting makes you friends. */
export function InviteScreen({ code }: { code: string }) {
  const api = useApi();
  const load = useCallback(() => api.getInvite(code), [api, code]);
  const { data: invite, failed, retry } = useLoad(load);
  const [joining, setJoining] = useState(false);
  const isGuest = useIsGuest();
  const { signInWithGoogle } = useAuth();

  if (!invite) {
    return (
      <Screen>
        {failed ? (
          <View className="mt-24">
            <Headline className="text-3xl">This invite link does not work</Headline>
            <Text className="mt-2 text-mist">Ask your friend to send it again.</Text>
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

  const { from, isYours, alreadyFriends } = invite;

  async function accept() {
    setJoining(true);
    try {
      await api.acceptInvite(code);
      router.replace(playPath);
    } catch {
      setJoining(false);
    }
  }

  return (
    <Screen>
      <View className="flex-1 justify-end pb-6">
        <Entrance>
          <Avatar player={from} size={80} />
        </Entrance>
        <Entrance index={1}>
          <Headline className="mt-5 text-[40px] leading-[42px]">
            {isYours ? 'This is your invite link' : `${from.name} wants to play`}
          </Headline>
        </Entrance>
        <Text className="mt-3 text-mist">
          {isYours
            ? 'Send it to the people you play with.'
            : alreadyFriends
              ? 'You are already friends.'
              : isGuest
                ? 'Sign in with Google to add them. What you did as a guest comes with you.'
                : 'Add them as a friend to score games together.'}
        </Text>
        {isYours ? (
          <Button
            variant="primary"
            className="mt-10"
            textClassName="text-lg"
            onPress={() => router.replace(friendsPath)}
          >
            Show my invite
          </Button>
        ) : alreadyFriends ? (
          <Button
            variant="primary"
            className="mt-10"
            textClassName="text-lg"
            onPress={() => router.replace(playPath)}
          >
            Go to Play
          </Button>
        ) : isGuest ? (
          <Button
            variant="primary"
            className="mt-10"
            textClassName="text-lg"
            disabled={joining}
            onPress={() => {
              // What they did as a guest moves to the account they sign in with.
              setJoining(true);
              signInWithGoogle().then(
                () => setJoining(false),
                () => setJoining(false),
              );
            }}
          >
            Continue with Google
          </Button>
        ) : (
          <Button
            variant="primary"
            icon="addFriend"
            className="mt-10"
            textClassName="text-lg"
            disabled={joining}
            onPress={() => void accept()}
          >
            {`Add ${from.name}`}
          </Button>
        )}
      </View>
    </Screen>
  );
}
