import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider, theme } from 'antd';
import koKR from 'antd/locale/ko_KR';
import 'dayjs/locale/ko';
import { useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppPage from './features/app/AppPage';
import AppNoticesPage from './features/appNotices/AppNoticesPage';
import { ApiError } from './shared/api/client';
import { shouldRetry } from './shared/api/errorMessage';
import { AuthProvider } from './shared/auth/AuthContext';
import LoginPage from './features/auth/LoginPage';
import { RequireAuth } from './shared/auth/RequireAuth';
import DbPage from './features/db/DbPage';
import OverviewPage from './features/overview/OverviewPage';
import ScrapePage from './features/scrape/ScrapePage';
import ServerPage from './features/server/ServerPage';
import AppLayout from './shared/layout/AppLayout';
import { STAGE_ENABLED } from './shared/layout/stages';
import { PeriodProvider } from './shared/period/PeriodContext';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (count, error) =>
        shouldRetry(count, error instanceof ApiError ? error.status : undefined),
      refetchOnWindowFocus: false,
      staleTime: 60_000,
    },
  },
});

function useDarkMode(): boolean {
  // matchMedia는 부를 때마다 새 객체를 돌려주므로 한 번만 만들어 감시를 계속 다시 붙이지 않는다.
  const [mq] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia?.('(prefers-color-scheme: dark)') : undefined,
  );
  const [dark, setDark] = useState(mq?.matches ?? false);
  useEffect(() => {
    if (!mq) return;
    const on = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [mq]);
  return dark;
}

export function AppRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <RequireAuth>
              <PeriodProvider>
                <AppLayout />
              </PeriodProvider>
            </RequireAuth>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="server" element={<ServerPage />} />
          <Route path="scrape" element={<ScrapePage />} />
          <Route path="db" element={<DbPage />} />
          <Route path="app" element={<AppPage />} />
          {STAGE_ENABLED.appNotices && <Route path="notices" element={<AppNoticesPage />} />}
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default function App() {
  const dark = useDarkMode();
  return (
    <ConfigProvider
      locale={koKR}
      theme={{ algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm }}
    >
      <QueryClientProvider client={queryClient}>
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </QueryClientProvider>
    </ConfigProvider>
  );
}
