import { useCallback, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { LoadState } from '../../components/LoadState.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { Button, buttonClass } from '../../components/ui/Button.tsx';
import { Icon } from '../../components/ui/icons.tsx';
import { friendsPath, playPath } from '@snooker365/shared';
import { useApi, useAuth, useIsGuest, useLoad } from '@snooker365/client';

/** Someone's invite link, opened after signing in. Accepting makes you friends. */
export function InviteScreen() {
  const api = useApi();
  const navigate = useNavigate();
  const code = useParams().code ?? '';
  const load = useCallback(() => api.getInvite(code), [api, code]);
  const { data: invite, failed, retry } = useLoad(load);
  const [joining, setJoining] = useState(false);
  const isGuest = useIsGuest();
  const { signInWithGoogle } = useAuth();

  if (!invite) {
    return failed ? (
      <div className="mt-24">
        <h1 className="headline text-3xl">This invite link does not work</h1>
        <p className="mt-2 text-mist">Ask your friend to send it again.</p>
        <Link to={playPath} className={buttonClass('secondary', 'mt-6 w-full')}>
          Go to Play
        </Link>
      </div>
    ) : (
      <LoadState failed={false} onRetry={retry} />
    );
  }

  const { from, isYours, alreadyFriends } = invite;

  async function accept() {
    setJoining(true);
    try {
      await api.acceptInvite(code);
      void navigate(playPath, { replace: true });
    } catch {
      setJoining(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col justify-end pb-6">
      <div className="entrance">
        <Avatar player={from} className="size-20 text-3xl" />
      </div>
      <h1 className="entrance headline mt-5 text-[2.5rem]" style={{ '--i': 1 } as CSSProperties}>
        {isYours ? 'This is your invite link' : `${from.name} wants to play`}
      </h1>
      <p className="mt-3 text-mist">
        {isYours
          ? 'Send it to the people you play with.'
          : alreadyFriends
            ? 'You are already friends.'
            : isGuest
              ? 'Sign in with Google to add them. What you did as a guest comes with you.'
              : 'Add them as a friend to score games together.'}
      </p>
      {isYours ? (
        <Link to={friendsPath} className={buttonClass('primary', 'mt-10 w-full text-lg')}>
          Show my invite
        </Link>
      ) : alreadyFriends ? (
        <Link to={playPath} className={buttonClass('primary', 'mt-10 w-full text-lg')}>
          Go to Play
        </Link>
      ) : isGuest ? (
        <Button
          variant="primary"
          className="mt-10 w-full text-lg"
          disabled={joining}
          onClick={() => {
            // Sign-in comes back to this page, now with an account.
            setJoining(true);
            void signInWithGoogle().catch(() => setJoining(false));
          }}
        >
          Continue with Google
        </Button>
      ) : (
        <Button
          variant="primary"
          className="mt-10 w-full text-lg"
          disabled={joining}
          onClick={() => void accept()}
        >
          <Icon name="addFriend" />
          Add {from.name}
        </Button>
      )}
    </div>
  );
}
