import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import Loading from '@/components/common/Loading';
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import NotFoundPage from '@/pages/NotFoundPage';

const AboutPage = lazy(() => import('@/pages/AboutPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const PlayersPage = lazy(() => import('@/pages/PlayersPage'));
const UserPublicProfilePage = lazy(() => import('@/pages/UserPublicProfilePage'));
const PublicGameDetailPage = lazy(() => import('@/pages/PublicGameDetailPage'));
const ProfilePage = lazy(() => import('@/pages/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const GamesListPage = lazy(() => import('@/pages/games/GamesListPage'));
const GameDetailPage = lazy(() => import('@/pages/games/GameDetailPage'));
const GameFormPage = lazy(() => import('@/pages/games/GameFormPage'));
const LogsListPage = lazy(() => import('@/pages/logs/LogsListPage'));
const LogDetailPage = lazy(() => import('@/pages/logs/LogDetailPage'));
const LogFormPage = lazy(() => import('@/pages/logs/LogFormPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 300_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route path="/" element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="game/:id" element={<PublicGameDetailPage />} />
                <Route path="players" element={<PlayersPage />} />
                <Route path="users/:id" element={<UserPublicProfilePage />} />
                <Route path="about" element={<AboutPage />} />

                <Route
                  path="profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="settings"
                  element={
                    <ProtectedRoute>
                      <SettingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="dashboard"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="games"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <GamesListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="games/create"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <GameFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="games/:id"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <GameDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="games/:id/edit"
                  element={
                    <ProtectedRoute requiredRole="ADMIN">
                      <GameFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="logs"
                  element={
                    <ProtectedRoute>
                      <LogsListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="logs/create"
                  element={
                    <ProtectedRoute>
                      <LogFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="logs/:id"
                  element={
                    <ProtectedRoute>
                      <LogDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="logs/:id/edit"
                  element={
                    <ProtectedRoute>
                      <LogFormPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
        <Toaster position="bottom-right" />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}