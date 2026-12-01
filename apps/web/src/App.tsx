import type { ApiClient } from '@snooker365/shared';
import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { SaveBanner } from './components/SaveBanner.tsx';
import { DrillScreen } from './screens/DrillScreen.tsx';
import { FinishScreen } from './screens/FinishScreen.tsx';
import { CurrentWeekRedirect, HomeScreen } from './screens/HomeScreen.tsx';
import { ResultsScreen } from './screens/ResultsScreen.tsx';
import { ApiProvider } from './state/api.tsx';
import { ProgressProvider } from './state/progress.tsx';

/** Everything except the router, which the entry point and tests supply. */
export function App({ api }: { api: ApiClient }) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <ApiProvider api={api}>
      <main>
        <ProgressProvider>
          <SaveBanner />
          <Routes>
            <Route path="/" element={<CurrentWeekRedirect />} />
            <Route path="/weeks/:week" element={<HomeScreen />} />
            <Route path="/weeks/:week/results" element={<ResultsScreen />} />
            <Route path="/weeks/:week/sessions/:sessionId/drills/:step" element={<DrillScreen />} />
            <Route path="/weeks/:week/sessions/:sessionId/finish" element={<FinishScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ProgressProvider>
      </main>
    </ApiProvider>
  );
}
