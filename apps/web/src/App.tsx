import type { ApiClient } from '@snooker365/shared';
import { Fragment, useEffect, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { DesktopNotice } from './components/DesktopNotice.tsx';
import { LoadState } from './components/LoadState.tsx';
import { SaveBanner } from './components/SaveBanner.tsx';
import { DrillScreen } from './screens/DrillScreen.tsx';
import { OnboardingScreen } from './screens/OnboardingScreen.tsx';
import { FinishScreen } from './screens/FinishScreen.tsx';
import { CurrentWeekRedirect, HomeScreen } from './screens/HomeScreen.tsx';
import { LiveGameBar } from './components/play/LiveGameBar.tsx';
import { ClaimScreen } from './screens/play/ClaimScreen.tsx';
import { CompetitionScreen } from './screens/play/CompetitionScreen.tsx';
import { FriendsScreen } from './screens/play/FriendsScreen.tsx';
import { GameScreen } from './screens/play/GameScreen.tsx';
import { InviteScreen } from './screens/play/InviteScreen.tsx';
import { PlayScreen } from './screens/play/PlayScreen.tsx';
import { ProfileScreen } from './screens/ProfileScreen.tsx';
import { ResultsScreen } from './screens/ResultsScreen.tsx';
import { SignInScreen } from './screens/SignInScreen.tsx';
import { browserPlatform } from './platform.ts';
import {
  ApiProvider,
  AuthProvider,
  PlatformProvider,
  ProgressProvider,
  useAuth,
  useNeedsOnboarding,
  type AuthClient,
} from '@snooker365/client';

/** Everything except the router, which the entry point and tests supply. */
export function App({ api, auth }: { api: ApiClient; auth: AuthClient }) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <PlatformProvider platform={browserPlatform}>
      <AuthProvider auth={auth}>
        <ApiProvider api={api}>
          {/* Phone first: one narrow column on every screen size. */}
          <main className="mx-auto flex max-w-[440px] flex-col px-4 pt-5 pb-10">
            <DesktopNotice>
              <SignedIn>
                <ProgressProvider loading={LoadState}>
                  <SaveBanner />
                  <Onboarded>
                    <Routes>
                      <Route path="/" element={<CurrentWeekRedirect />} />
                      <Route path="/weeks/:week" element={<HomeScreen />} />
                      <Route path="/weeks/:week/results" element={<ResultsScreen />} />
                      <Route path="/profile" element={<ProfileScreen />} />
                      <Route path="/play" element={<PlayScreen />} />
                      <Route path="/play/friends" element={<FriendsScreen />} />
                      <Route path="/play/games/:id" element={<GameScreen />} />
                      <Route path="/play/competitions/:id" element={<CompetitionScreen />} />
                      <Route path="/invite/:code" element={<InviteScreen />} />
                      <Route path="/claim/:code" element={<ClaimScreen />} />
                      <Route
                        path="/weeks/:week/sessions/:sessionId/drills/:step"
                        element={<DrillScreen />}
                      />
                      <Route
                        path="/weeks/:week/sessions/:sessionId/finish"
                        element={<FinishScreen />}
                      />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                    <LiveGameBar />
                  </Onboarded>
                </ProgressProvider>
              </SignedIn>
            </DesktopNotice>
          </main>
        </ApiProvider>
      </AuthProvider>
    </PlatformProvider>
  );
}

/** Onboarding comes first, once. The address is kept, so an invite link still opens after it. */
function Onboarded({ children }: { children: ReactNode }) {
  return useNeedsOnboarding() ? <OnboardingScreen /> : children;
}

/**
 * Shows its children to a signed-in player, or a guest, and the sign-in screen to anyone else.
 * Everything below starts again for a different user, so a guest who signs in sees their account's
 * progress, merged with what they did as a guest.
 */
function SignedIn({ children }: { children: ReactNode }) {
  const { data, isPending, error, refetch } = useAuth().useSession();

  if (isPending || (error && !data)) {
    return <LoadState failed={!isPending} onRetry={() => void refetch()} />;
  }
  if (!data) return <SignInScreen />;
  return <Fragment key={data.user.id}>{children}</Fragment>;
}
