import { useApi, useIsGuest, useLoad } from '@snooker365/client';
import { claimPath, playPath, type GuestPlayer, type Me, type Player } from '@snooker365/shared';
import { useCallback, useState } from 'react';
import { Share, View } from 'react-native';
import { KeepProgress } from '../../components/KeepProgress.tsx';
import { InviteCard } from '../../components/play/InviteCard.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button, IconButton } from '../../components/ui/Button.tsx';
import { cn } from '../../components/ui/cn.ts';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Headline, Text } from '../../components/ui/Text.tsx';
import { SITE_URL } from '../../lib/config.ts';

export function FriendsScreen() {
  const api = useApi();
  const load = useCallback(
    () => Promise.all([api.getMe(), api.listFriends(), api.listGuests()]),
    [api],
  );
  const { data, failed, retry } = useLoad(load);

  return (
    <Screen>
      <BackHeader href={playPath} label="Back" returnToPrevious />
      <Entrance>
        <Headline className="mt-6 text-[40px] leading-[42px]">Friends</Headline>
      </Entrance>
      {data ? (
        <Friends me={data[0]} friends={data[1]} guests={data[2]} onChange={retry} />
      ) : (
        <LoadState failed={failed} onRetry={retry} />
      )}
    </Screen>
  );
}

function Friends({
  me,
  friends,
  guests,
  onChange,
}: {
  me: Me;
  friends: Player[];
  guests: GuestPlayer[];
  onChange: () => void;
}) {
  const isGuest = useIsGuest();
  return (
    <>
      <View className="mt-6">
        {isGuest ? (
          <KeepProgress>
            Sign in with Google to invite friends, so they can watch your games live. Your progress
            and games come with you.
          </KeepProgress>
        ) : (
          <InviteCard me={me} />
        )}
      </View>
      {friends.length > 0 && (
        <View accessibilityLabel="Your friends" className="mt-8 border-y border-line">
          {friends.map((friend, index) => (
            <FriendRow key={friend.id} friend={friend} first={index === 0} onRemoved={onChange} />
          ))}
        </View>
      )}
      {guests.length > 0 && (
        <View className="mt-8">
          <Text accessibilityRole="header" className="text-sm text-mist">
            Without the app
          </Text>
          <Text className="mt-1 text-sm text-mist">
            If one of them joins, send them their link. It gives them the games you scored for them.
          </Text>
          <View className="mt-3 border-y border-line">
            {guests.map((guest, index) => (
              <GuestRow key={guest.id} guest={guest} first={index === 0} onRemoved={onChange} />
            ))}
          </View>
        </View>
      )}
    </>
  );
}

/** A guest player: send their claim link, or remove them if they were added by mistake. */
function GuestRow({
  guest,
  first,
  onRemoved,
}: {
  guest: GuestPlayer;
  first: boolean;
  onRemoved: () => void;
}) {
  const api = useApi();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');
  // Always the public site, as for invites, so the link opens wherever they are.
  const link = `${SITE_URL}${claimPath(guest.claimCode)}`;

  async function send() {
    try {
      await Share.share({ message: `Your snooker games are waiting for you: ${link}` });
    } catch {
      // Closing the share sheet is not an error worth showing.
    }
  }

  async function remove() {
    if (!confirming) return setConfirming(true);
    try {
      await api.removeGuest(guest.id);
      onRemoved();
    } catch {
      setConfirming(false);
      setMessage(`${guest.name} has games on record, so they stay.`);
    }
  }

  return (
    <View className={cn('py-2', !first && 'border-t border-line')}>
      <View className="min-h-12 flex-row items-center gap-3">
        <Avatar player={guest} />
        <Text numberOfLines={1} className="min-w-0 flex-1 font-sans-semibold">
          {guest.name}
        </Text>
        <IconButton
          icon="share"
          label={`Send ${guest.name} their link`}
          variant="quiet"
          onPress={() => void send()}
        />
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
            label={`Remove ${guest.name}`}
            variant="quiet"
            onPress={() => void remove()}
          />
        )}
      </View>
      {message !== '' && (
        <Text accessibilityLiveRegion="polite" className="text-sm text-mist">
          {message}
        </Text>
      )}
    </View>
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
