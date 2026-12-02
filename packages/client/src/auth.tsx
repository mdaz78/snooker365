/** Who is signed in. The entry point supplies Better Auth; tests supply a stand-in. */
import { createContext, useContext, type ReactNode } from 'react';

export interface Session {
  user: { id: string; name: string };
}

export interface AuthClient {
  useSession(): {
    data: Session | null;
    isPending: boolean;
    error: unknown;
    refetch(): unknown;
  };
  /** Leaves the page for Google and comes back signed in. */
  signInWithGoogle(): Promise<unknown>;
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
