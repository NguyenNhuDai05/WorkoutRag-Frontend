import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { AdminGuard } from './guards/AdminGuard';
import { AuthGuard } from './guards/AuthGuard';
import { routes } from './paths';

const AdminPage = lazy(() => import('@/pages/admin/AdminPage'));
const AuthPage = lazy(() => import('@/pages/public/AuthPage'));
const LandingPage = lazy(() => import('@/pages/public/LandingPage'));
const SettingsPage = lazy(() => import('@/pages/shared/SettingsPage'));
const DashboardPage = lazy(() => import('@/pages/user/DashBoardPage'));
const GeneratorPage = lazy(() => import('@/pages/user/GeneratorPage'));
const OnboardingPage = lazy(() => import('@/pages/user/OnboardingPage'));
const ProfilePage = lazy(() => import('@/pages/user/ProfilePage'));
const WorkoutDetailPage = lazy(
  () => import('@/pages/user/WorkoutDetailPage'),
);

function RouteFallback() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      Đang tải…
    </div>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path={routes.home} element={<LandingPage />} />
        <Route path={routes.auth} element={<AuthPage />} />
        <Route
          path={routes.onboarding}
          element={
            <AuthGuard>
              <OnboardingPage />
            </AuthGuard>
          }
        />
        <Route
          path={routes.dashboard}
          element={
            <AuthGuard>
              <DashboardPage />
            </AuthGuard>
          }
        />
        <Route
          path={routes.generate}
          element={
            <AuthGuard>
              <GeneratorPage />
            </AuthGuard>
          }
        />
        <Route
          path={routes.settings}
          element={
            <AuthGuard>
              <SettingsPage />
            </AuthGuard>
          }
        />
        <Route
          path={routes.profile}
          element={
            <AuthGuard>
              <ProfilePage />
            </AuthGuard>
          }
        />
        <Route
          path={routes.workoutDetail}
          element={
            <AuthGuard>
              <WorkoutDetailPage />
            </AuthGuard>
          }
        />
        <Route
          path={routes.admin}
          element={
            <AdminGuard>
              <AdminPage />
            </AdminGuard>
          }
        />
        <Route path="*" element={<Navigate to={routes.home} replace />} />
      </Routes>
    </Suspense>
  );
}
