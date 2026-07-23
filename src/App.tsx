import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/public/LandingPage';
import AuthPage from './pages/public/AuthPage';
import DashboardPage from './pages/user/DashBoardPage';
import GeneratorPage from './pages/user/GeneratorPage';
import OnboardingPage from './pages/user/OnboardingPage';
import SettingsPage from './pages/shared/SettingsPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';
import AdminPage from './pages/admin/AdminPage';
import ProfilePage from './pages/user/ProfilePage';
import WorkoutDetailPage from './pages/user/WorkoutDetailPage';


export default function App() {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/onboarding" element={
                <ProtectedRoute>
                    <OnboardingPage />
                </ProtectedRoute>
            } />
            <Route path="/dashboard" element={
                <ProtectedRoute>
                    <DashboardPage />
                </ProtectedRoute>
            } />
            <Route path="/generate" element={
                <ProtectedRoute>
                    <GeneratorPage />
                </ProtectedRoute>
            } />
            <Route path="/settings" element={
                <ProtectedRoute>
                    <SettingsPage />
                </ProtectedRoute>
            } />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/workouts/:id" element={<ProtectedRoute><WorkoutDetailPage /></ProtectedRoute>} />
            <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
        </Routes>
    );
}
