import { useAuth } from '../state/auth.tsx';
import { useProgress } from '../state/progress.tsx';
import { Button } from './ui/Button.tsx';

const banner = 'mb-5 flex items-center gap-4 border-l-4 border-red bg-panel px-4 py-3 animate-show';

/** Appears only when something the player entered has not been saved. */
export function SaveBanner() {
  const { saveStatus, retrySave } = useProgress();
  const { signInWithGoogle } = useAuth();

  if (saveStatus === 'offline') {
    return (
      <div className={banner} role="alert">
        <p className="flex-1">Not saved yet. Keep this page open.</p>
        <Button variant="light" onClick={retrySave}>
          Save again
        </Button>
      </div>
    );
  }
  if (saveStatus === 'signed-out') {
    return (
      <div className={banner} role="alert">
        <p className="flex-1">
          You were signed out, so your latest changes were not saved. Sign in, then enter them
          again.
        </p>
        <Button variant="light" onClick={() => void signInWithGoogle()}>
          Sign in again
        </Button>
      </div>
    );
  }
  if (saveStatus === 'rejected') {
    return (
      <p className={banner} role="alert">
        A change could not be saved. Reload the page to see what is stored.
      </p>
    );
  }
  return null;
}
