/** Who is signed in. The entry point supplies Better Auth; tests supply a stand-in. */
import { createContext, useContext, type ReactNode } from 'react';

export interface Session {
  user: {
    id: string;
    name: string;
    /** Trying the app without an account. Signing in with Google keeps what they have done. */
    isAnonymous?: boolean | null;
  };
}

export interface AuthClient {
  useSession(): {
    data: Session | null;
    isPending: boolean;
    error: unknown;
    refetch(): unknown;
  };
  /**
   * Leaves the page for Google and comes back signed in. A guest's progress and games move to the
   * account.
   */
  signInWithGoogle(): Promise<unknown>;
  /** Starts trying the app without an account. */
  signInAsGuest(): Promise<unknown>;
  signOut(): Promise<unknown>;
}

const AuthContext = createContext<AuthClient | null>(null);

export function AuthProvider({ auth, children }: { auth: AuthClient; children: ReactNode }) {
  return <AuthContext value={auth}>{children}</AuthContext>;
}

export function useAuth(): AuthClient {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth needs an AuthProvider');
  return auth;
}

/** True while the player is trying the app without an account. */
export function useIsGuest(): boolean {
  return useAuth().useSession().data?.user.isAnonymous === true;
}
