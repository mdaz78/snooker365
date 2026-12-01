/** Shown while something is loading, or when it could not be loaded. */
export function LoadState({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  if (!failed) {
    return (
      <p className="muted" role="status">
        Loading…
      </p>
    );
  }
  return (
    <div className="card" role="alert">
      <p>Could not load this. Check your connection.</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
