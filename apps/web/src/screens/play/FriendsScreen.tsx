import type { Me, Player } from '@snooker365/shared';
import { useCallback, useState } from 'react';
import { InviteCard } from '../../components/InviteCard.tsx';
import { LoadState } from '../../components/LoadState.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { IconButton } from '../../components/ui/IconButton.tsx';
import { Icon } from '../../components/ui/icons.tsx';
import { playPath } from '../../paths.ts';
import { useApi } from '../../state/api.tsx';
import { useLoad } from '../../state/use-load.ts';

export function FriendsScreen() {
  const api = useApi();
  const load = useCallback(() => Promise.all([api.getMe(), api.listFriends()]), [api]);
  const { data, failed, retry } = useLoad(load);

  return (
    <div className="flex flex-col pb-12">
      <BackHeader to={playPath} backLabel="Back" returnToPrevious />
      <h1 className="entrance headline mt-6 text-[2.5rem]">Friends</h1>
      {data ? (
        <Friends me={data[0]} friends={data[1]} onChange={retry} />
      ) : (
        <LoadState failed={failed} onRetry={retry} />
      )}
    </div>
  );
}

function Friends({ me, friends, onChange }: { me: Me; friends: Player[]; onChange: () => void }) {
  return (
    <>
      <div className="mt-6">
        <InviteCard me={me} />
      </div>
      {friends.length > 0 && (
        <ul aria-label="Your friends" className="mt-8 divide-y divide-line border-y border-line">
          {friends.map((friend) => (
            <FriendRow key={friend.id} friend={friend} onRemoved={onChange} />
          ))}
        </ul>
      )}
    </>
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
