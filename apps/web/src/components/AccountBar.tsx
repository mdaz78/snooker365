import { useAuth } from '../state/auth.tsx';
import { Button } from './ui/Button.tsx';

/** Who is signed in, and the way out. */
export function AccountBar() {
  const auth = useAuth();
  const { data } = auth.useSession();
  if (!data) return null;

  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-mist">Signed in as {data.user.name}</span>
      <Button onClick={() => void auth.signOut()}>Sign out</Button>
    </div>
  );
}
