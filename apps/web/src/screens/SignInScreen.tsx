import { useState, type CSSProperties } from 'react';
import { Button } from '../components/ui/Button.tsx';
import { Tag } from '../components/ui/Tag.tsx';
import { useAuth } from '@snooker365/client';

export function SignInScreen() {
  const { signInWithGoogle, signInAsGuest } = useAuth();
  const [leaving, setLeaving] = useState(false);

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col justify-end pb-6">
      <div className="entrance">
        <Tag>52 weeks to a century</Tag>
      </div>
      <h1
        className="entrance headline border-l-4 border-gold bg-panel px-4 py-5 text-6xl"
        style={{ '--i': 1 } as CSSProperties}
      >
        Snooker 365
      </h1>
      <p className="entrance mt-6 text-lg" style={{ '--i': 2 } as CSSProperties}>
        A 52-week training programme that takes you from a 15 to 20 break towards a century, in
        three sessions a week.
      </p>
      <p className="mt-2 text-mist">Sign in to keep your progress on any device.</p>
      <Button
        variant="primary"
        className="mt-10 text-lg"
        disabled={leaving}
        onClick={() => {
          setLeaving(true);
          void signInWithGoogle().catch(() => setLeaving(false));
        }}
      >
        Continue with Google
      </Button>
      <Button
        variant="quiet"
        className="mt-6 self-center"
        disabled={leaving}
        onClick={() => {
          setLeaving(true);
          void signInAsGuest().catch(() => setLeaving(false));
        }}
      >
        Try it first, without an account
      </Button>
    </div>
  );
}
