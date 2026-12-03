import { useAuth } from '@snooker365/client';
import { useState, type ReactNode } from 'react';
import { Button } from './ui/Button.tsx';

/**
 * Asks someone trying the app as a guest to sign in. Everything they have done moves to their
 * account, so nothing is lost. `children` says what signing in gives them here.
 */
export function KeepProgress({ children }: { children: ReactNode }) {
  const { signInWithGoogle } = useAuth();
  const [leaving, setLeaving] = useState(false);

  return (
    <section aria-labelledby="keep-progress" className="border-l-4 border-gold bg-panel p-4">
      <h2 id="keep-progress" className="font-bold">
        You're trying it as a guest
      </h2>
      <p className="mt-1 text-sm text-mist">{children}</p>
      <Button
        variant="primary"
        className="mt-4 w-full"
        disabled={leaving}
        onClick={() => {
          setLeaving(true);
          void signInWithGoogle().catch(() => setLeaving(false));
        }}
      >
        Continue with Google
      </Button>
    </section>
  );
}
