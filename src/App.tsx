import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashBoardPage';
import GeneratorPage from './pages/GeneratorPage';
import OnboardingPage from './pages/OnboardingPage';
import { ProtectedRoute } from './components/ProtectedRoute';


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
        </Routes>
    );
}