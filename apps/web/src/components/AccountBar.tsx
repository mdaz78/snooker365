import { useAuth } from '../state/auth.tsx';

/** Who is signed in, and the way out. */
export function AccountBar() {
  const auth = useAuth();
  const { data } = auth.useSession();
  if (!data) return null;

  return (
    <div className="row">
      <span className="muted">Signed in as {data.user.name}</span>
      <button type="button" onClick={() => void auth.signOut()}>
        Sign out
      </button>
    </div>
  );
}
