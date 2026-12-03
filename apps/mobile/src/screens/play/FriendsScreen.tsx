import { useApi, useLoad } from '@snooker365/client';
import { playPath, type Me, type Player } from '@snooker365/shared';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { InviteCard } from '../../components/play/InviteCard.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button, IconButton } from '../../components/ui/Button.tsx';
import { cn } from '../../components/ui/cn.ts';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Headline, Text } from '../../components/ui/Text.tsx';

export function FriendsScreen() {
  const api = useApi();
  const load = useCallback(() => Promise.all([api.getMe(), api.listFriends()]), [api]);
  const { data, failed, retry } = useLoad(load);

  return (
    <Screen>
      <BackHeader href={playPath} label="Back" returnToPrevious />
      <Entrance>
        <Headline className="mt-6 text-[40px] leading-[42px]">Friends</Headline>
      </Entrance>
      {data ? (
        <Friends me={data[0]} friends={data[1]} onChange={retry} />
      ) : (
        <LoadState failed={failed} onRetry={retry} />
      )}
    </Screen>
  );
}

function Friends({ me, friends, onChange }: { me: Me; friends: Player[]; onChange: () => void }) {
  return (
    <>
      <View className="mt-6">
        <InviteCard me={me} />
      </View>
      {friends.length > 0 && (
        <View accessibilityLabel="Your friends" className="mt-8 border-y border-line">
          {friends.map((friend, index) => (
            <FriendRow key={friend.id} friend={friend} first={index === 0} onRemoved={onChange} />
          ))}
        </View>
      )}
    </>
  );
}

/** Removing takes two taps, so a stray tap cannot lose a friend. */
function FriendRow({
  friend,
  first,
  onRemoved,
}: {
  friend: Player;
  first: boolean;
  onRemoved: () => void;
}) {
  const api = useApi();
  const [confirming, setConfirming] = useState(false);

  async function remove() {
    if (!confirming) return setConfirming(true);
    await api.removeFriend(friend.id);
    onRemoved();
  }

  return (
    <View
      className={cn('min-h-14 flex-row items-center gap-3 py-2', !first && 'border-t border-line')}
    >
      <Avatar player={friend} />
      <Text numberOfLines={1} className="min-w-0 flex-1 font-sans-semibold">
        {friend.name}
      </Text>
      {confirming ? (
        <Button
          variant="primary"
          icon="erase"
          className="min-h-10 px-3"
          textClassName="text-sm"
          onPress={() => void remove()}
        >
          Remove
        </Button>
      ) : (
        <IconButton
          icon="close"
          label={`Remove ${friend.name}`}
          variant="quiet"
          onPress={() => void remove()}
        />
      )}
    </View>
  );
}
