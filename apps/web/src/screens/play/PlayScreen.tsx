import { firstName } from '@snooker365/shared';
import { useCallback, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { LoadState } from '../../components/LoadState.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { buttonClass } from '../../components/ui/Button.tsx';
import { Header } from '../../components/ui/Header.tsx';
import { Icon } from '../../components/ui/icons.tsx';
import { LinkRow, List } from '../../components/ui/List.tsx';
import { friendsPath } from '../../paths.ts';
import { useApi } from '../../state/api.tsx';
import { useLoad } from '../../state/use-load.ts';

/** Where games start: friends to play with, and later the games themselves. */
export function PlayScreen() {
  const api = useApi();
  const load = useCallback(() => api.listFriends(), [api]);
  const { data: friends, failed, retry } = useLoad(load);

  return (
    <div className="flex flex-col pb-12">
      <Header />
      <h1 className="entrance headline mt-7 text-[2.5rem]">Play</h1>
      {!friends ? (
        <LoadState failed={failed} onRetry={retry} />
      ) : friends.length === 0 ? (
        <section className="entrance mt-6" style={{ '--i': 1 } as CSSProperties}>
          <p className="text-mist">Add the people you play with. Everyone signs in with Google.</p>
          <Link to={friendsPath} className={buttonClass('primary', 'mt-5 w-full text-lg')}>
            <Icon name="addFriend" />
            Invite a friend
          </Link>
        </section>
      ) : (
        <section className="entrance mt-6" style={{ '--i': 1 } as CSSProperties}>
          <ul aria-label="Friends" className="flex gap-3 overflow-x-auto pb-1">
            {friends.map((friend) => (
              <li key={friend.id} className="flex w-14 shrink-0 flex-col items-center gap-1.5">
                <Avatar player={friend} className="size-12 text-lg" />
                <span className="w-full truncate text-center text-xs text-mist">
                  {firstName(friend.name)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <List>
              <LinkRow to={friendsPath} icon="friends">
                Friends
              </LinkRow>
            </List>
          </div>
        </section>
      )}
    </div>
  );
}
