import { useProgress } from '../state/progress.tsx';

/** Appears only when something the player entered has not been saved. */
export function SaveBanner() {
  const { saveStatus, retrySave } = useProgress();

  if (saveStatus === 'offline') {
    return (
      <div className="card warning" role="alert">
        <p>Not saved yet. Keep this page open.</p>
        <button type="button" onClick={retrySave}>
          Save again
        </button>
      </div>
    );
  }
  if (saveStatus === 'rejected') {
    return (
      <p className="card warning" role="alert">
        A change could not be saved. Reload the page to see what is stored.
      </p>
    );
  }
  return null;
}
