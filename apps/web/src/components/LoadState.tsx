import { Button } from './ui/Button.tsx';

/** Shown while something is loading, or when it could not be loaded. */
export function LoadState({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  if (!failed) {
    return (
      <p className="py-24 text-center text-mist" role="status">
        Loading…
      </p>
    );
  }
  return (
    <div className="mt-24 border-l-4 border-red bg-panel px-4 py-4" role="alert">
      <p>Could not load this. Check your connection.</p>
      <Button variant="light" className="mt-3" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
