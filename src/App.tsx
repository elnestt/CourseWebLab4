import { BrowserRouter, Route, Routes } from 'react-router';
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import HomePage from '@/pages/HomePage';
import AboutPage from '@/pages/AboutPage';
import NotFoundPage from '@/pages/NotFoundPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import ProfilePage from '@/pages/ProfilePage';
import SettingsPage from '@/pages/SettingsPage';
import PlayersPage from '@/pages/PlayersPage';
import UserPublicProfilePage from '@/pages/UserPublicProfilePage';
import PublicGameDetailPage from '@/pages/PublicGameDetailPage';
import GamesListPage from '@/pages/games/GamesListPage';
import GameDetailPage from '@/pages/games/GameDetailPage';
import GameFormPage from '@/pages/games/GameFormPage';
import LogsListPage from '@/pages/logs/LogsListPage';
import LogDetailPage from '@/pages/logs/LogDetailPage';
import LogFormPage from '@/pages/logs/LogFormPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="game/:id" element={<PublicGameDetailPage />} />
          <Route path="players" element={<PlayersPage />} />
          <Route path="users/:id" element={<UserPublicProfilePage />} />

          <Route
            path="dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="games"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <GamesListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="games/create"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <GameFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="games/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <GameDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="games/:id/edit"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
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

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}