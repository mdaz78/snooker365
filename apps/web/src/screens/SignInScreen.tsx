import { useState } from 'react';
import { useAuth } from '../state/auth.tsx';

export function SignInScreen() {
  const { signInWithGoogle } = useAuth();
  const [leaving, setLeaving] = useState(false);

  return (
    <div className="legacy flex flex-col gap-3.5">
      <h1>Snooker 365</h1>
      <p>
        A 52-week training programme that takes you from a 15 to 20 break towards a century, in
        three sessions a week.
      </p>
      <p className="muted">Sign in to keep your progress on any device.</p>
      <button
        type="button"
        className="primary"
        disabled={leaving}
        onClick={() => {
          setLeaving(true);
          void signInWithGoogle().catch(() => setLeaving(false));
        }}
      >
        Continue with Google
      </button>
    </div>
  );
}
