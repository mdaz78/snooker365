import { useApi, useAuth, useIsGuest, useLoad } from '@snooker365/client';
import { firstName, friendsPath, playPath } from '@snooker365/shared';
import { useCallback, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { LoadState } from '../../components/LoadState.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { Button, buttonClass } from '../../components/ui/Button.tsx';

/**
 * A guest player's link, sent by the person who scored their games. Accepting makes those games
 * yours, and makes you friends with whoever sent it.
 */
export function ClaimScreen() {
  const api = useApi();
  const navigate = useNavigate();
  const code = useParams().code ?? '';
  const load = useCallback(() => api.getClaim(code), [api, code]);
  const { data: claim, failed, retry } = useLoad(load);
  const isGuest = useIsGuest();
  const { signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!claim) {
    return failed ? (
      <div className="mt-24">
        <h1 className="headline text-3xl">This link does not work</h1>
        <p className="mt-2 text-mist">It may have been used already.</p>
        <Link to={playPath} className={buttonClass('secondary', 'mt-6 w-full')}>
          Go to Play
        </Link>
      </div>
    ) : (
      <LoadState failed={false} onRetry={retry} />
    );
  }

  const { guest, owner, isYours } = claim;

  async function accept() {
    setBusy(true);
    setError('');
    try {
      await api.acceptClaim(code);
      void navigate(playPath, { replace: true });
    } catch {
      setError('Could not take over these games. You may have played against them yourself.');
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col justify-end pb-6">
      <div className="entrance">
        <Avatar player={owner} className="size-20 text-3xl" />
      </div>
      <h1 className="entrance headline mt-5 text-[2.5rem]" style={{ '--i': 1 } as CSSProperties}>
        {isYours ? `${guest.name}'s link` : `${owner.name} has been scoring your games`}
      </h1>
      <p className="mt-3 text-mist">
        {isYours
          ? `Send it to ${firstName(guest.name)}. When they join, it gives them the games you scored for them.`
          : `They added you as ${guest.name}. Take over those games, and you and ${firstName(owner.name)} become friends.`}
      </p>
      {error && (
        <p className="mt-3 text-sm text-red" role="alert">
          {error}
        </p>
      )}
      {isYours ? (
        <Link to={friendsPath} className={buttonClass('primary', 'mt-10 w-full text-lg')}>
          Go to Friends
        </Link>
      ) : isGuest ? (
        <Button
          variant="primary"
          className="mt-10 w-full text-lg"
          disabled={busy}
          onClick={() => {
            // Sign-in comes back to this page, now with an account.
            setBusy(true);
            void signInWithGoogle().catch(() => setBusy(false));
          }}
        >
          Continue with Google
        </Button>
      ) : (
        <Button
          variant="primary"
          className="mt-10 w-full text-lg"
          disabled={busy}
          onClick={() => void accept()}
        >
          These games are mine
        </Button>
      )}
    </div>
  );
}
