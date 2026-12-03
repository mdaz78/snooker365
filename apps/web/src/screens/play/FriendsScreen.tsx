import { claimPath, type GuestPlayer, type Me, type Player, playPath } from '@snooker365/shared';
import { useCallback, useState } from 'react';
import { InviteCard } from '../../components/InviteCard.tsx';
import { KeepProgress } from '../../components/KeepProgress.tsx';
import { LoadState } from '../../components/LoadState.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { IconButton } from '../../components/ui/IconButton.tsx';
import { Icon } from '../../components/ui/icons.tsx';
import { useApi, useIsGuest, useLoad } from '@snooker365/client';

export function FriendsScreen() {
  const api = useApi();
  const load = useCallback(
    () => Promise.all([api.getMe(), api.listFriends(), api.listGuests()]),
    [api],
  );
  const { data, failed, retry } = useLoad(load);

  return (
    <div className="flex flex-col pb-12">
      <BackHeader to={playPath} backLabel="Back" returnToPrevious />
      <h1 className="entrance headline mt-6 text-[2.5rem]">Friends</h1>
      {data ? (
        <Friends me={data[0]} friends={data[1]} guests={data[2]} onChange={retry} />
      ) : (
        <LoadState failed={failed} onRetry={retry} />
      )}
    </div>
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
      <div className="mt-6">
        {isGuest ? (
          <KeepProgress>
            Sign in with Google to invite friends, so they can watch your games live. Your progress
            and games come with you.
          </KeepProgress>
        ) : (
          <InviteCard me={me} />
        )}
      </div>
      {friends.length > 0 && (
        <ul aria-label="Your friends" className="mt-8 divide-y divide-line border-y border-line">
          {friends.map((friend) => (
            <FriendRow key={friend.id} friend={friend} onRemoved={onChange} />
          ))}
        </ul>
      )}
      {guests.length > 0 && (
        <section aria-labelledby="guests" className="mt-8">
          <h2 id="guests" className="text-sm text-mist">
            Without the app
          </h2>
          <p className="mt-1 text-sm text-mist">
            If one of them joins, send them their link. It gives them the games you scored for them.
          </p>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {guests.map((guest) => (
              <GuestRow key={guest.id} guest={guest} onRemoved={onChange} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** A guest player: send their claim link, or remove them if they were added by mistake. */
function GuestRow({ guest, onRemoved }: { guest: GuestPlayer; onRemoved: () => void }) {
  const api = useApi();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');
  const link = `${window.location.origin}${claimPath(guest.claimCode)}`;

  async function send() {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Your snooker games', url: link });
      } catch {
        // Closing the share sheet is not an error worth showing.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
      setMessage('Link copied.');
    } catch {
      setMessage(link);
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
    <li className="py-2">
      <div className="flex min-h-12 items-center gap-3">
        <Avatar player={guest} />
        <span className="min-w-0 flex-1 truncate font-semibold">{guest.name}</span>
        <IconButton
          icon="share"
          label={`Send ${guest.name} their link`}
          variant="quiet"
          onClick={() => void send()}
        />
        {confirming ? (
          <Button
            variant="primary"
            className="min-h-10 px-3 text-sm"
            onClick={() => void remove()}
            onBlur={() => setConfirming(false)}
            autoFocus
          >
            <Icon name="erase" className="size-4" />
            Remove
          </Button>
        ) : (
          <IconButton
            icon="close"
            label={`Remove ${guest.name}`}
            variant="quiet"
            onClick={() => void remove()}
          />
        )}
      </div>
      {message && (
        <p className="text-sm break-all text-mist" role="status">
          {message}
        </p>
      )}
    </li>
  );
}

/** Removing takes two taps, so a stray tap cannot lose a friend. */
function FriendRow({ friend, onRemoved }: { friend: Player; onRemoved: () => void }) {
  const api = useApi();
  const [confirming, setConfirming] = useState(false);

  async function remove() {
    if (!confirming) return setConfirming(true);
    await api.removeFriend(friend.id);
    onRemoved();
  }

  return (
    <li className="flex min-h-14 items-center gap-3 py-2">
      <Avatar player={friend} />
      <span className="min-w-0 flex-1 truncate font-semibold">{friend.name}</span>
      {confirming ? (
        <Button
          variant="primary"
          className="min-h-10 px-3 text-sm"
          onClick={() => void remove()}
          onBlur={() => setConfirming(false)}
          autoFocus
        >
          <Icon name="erase" className="size-4" />
          Remove
        </Button>
      ) : (
        <IconButton
          icon="close"
          label={`Remove ${friend.name}`}
          variant="quiet"
          onClick={() => void remove()}
        />
      )}
    </li>
  );
}
