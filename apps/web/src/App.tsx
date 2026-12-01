import type { ApiClient } from '@snooker365/shared';
import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { SaveBanner } from './components/SaveBanner.tsx';
import { CurrentWeekRedirect, HomeScreen } from './screens/HomeScreen.tsx';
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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ProgressProvider>
      </main>
    </ApiProvider>
  );
}
