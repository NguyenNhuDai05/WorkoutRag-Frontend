import React, { createContext, useContext, useEffect, useState } from 'react';
import type { UserRole } from '@/features/auth/types';
import { userApi } from '@/features/user/api/userApi';
import { workoutDraftStorage } from '@/features/workout/workout-generator/lib/workoutDraftStorage';
import { authStorage } from '@/shared/lib/authStorage';
import {
  getJwtOnboardingStatus,
  getJwtRole,
  getJwtUsername,
} from '@/shared/lib/jwt';

type AuthContextType = {
  token: string | null;
  username: string | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  isCheckingOnboarding: boolean;
  login: (newToken: string, hasCompleted?: boolean, role?: UserRole) => void;
  setHasCompletedOnboarding: (value: boolean) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(authStorage.getToken);
  const [role, setRole] = useState<UserRole | null>(
    () => authStorage.getRole() ?? getJwtRole(authStorage.getToken()),
  );
  const [hasCompletedOnboarding, setHasCompleted] = useState<boolean>(() => {
    const override = authStorage.getOnboardingStatus();
    return override ?? getJwtOnboardingStatus(authStorage.getToken());
  });
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(
    () => Boolean(token) && role === 'customer',
  );
  const login = (newToken: string, hasCompletedOverride?: boolean, roleOverride?: UserRole) => {
    authStorage.setToken(newToken); setToken(newToken);
    const nextRole = roleOverride ?? getJwtRole(newToken);
    if (nextRole) authStorage.setRole(nextRole); setRole(nextRole);
    const completed = hasCompletedOverride ?? getJwtOnboardingStatus(newToken);
    authStorage.setOnboardingStatus(completed); setHasCompleted(completed);
    setIsCheckingOnboarding(nextRole === 'customer');
  };
  const setHasCompletedOnboarding = (value: boolean) => { authStorage.setOnboardingStatus(value); setHasCompleted(value); };
  const logout = () => {
    authStorage.clear();
    workoutDraftStorage.clear();
    setToken(null);
    setRole(null);
    setHasCompleted(false);
    setIsCheckingOnboarding(false);
  };
  useEffect(() => { const handleUnauthorized = () => { authStorage.clear(); setToken(null); setRole(null); setHasCompleted(false); setIsCheckingOnboarding(false); }; window.addEventListener('workoutrag:unauthorized', handleUnauthorized); return () => window.removeEventListener('workoutrag:unauthorized', handleUnauthorized); }, []);
  useEffect(() => {
    if (!token || role !== 'customer') {
      return;
    }

    let cancelled = false;

    userApi.getProfile()
      .then(profile => {
        if (cancelled) return;
        const completed =
          profile.age !== null &&
          profile.weightKg !== null &&
          profile.heightCm !== null &&
          Boolean(profile.gender) &&
          Boolean(profile.athleticLevel) &&
          profile.lifestyleProfile !== null;
        authStorage.setOnboardingStatus(completed);
        setHasCompleted(completed);
      })
      .catch(() => {
        // Keep the login/JWT value when the profile cannot be checked.
      })
      .finally(() => {
        if (!cancelled) setIsCheckingOnboarding(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, role]);

  return <AuthContext.Provider value={{ token, username: getJwtUsername(token), role, isAuthenticated: !!token, hasCompletedOnboarding, isCheckingOnboarding, login, logout, setHasCompletedOnboarding }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used within an AuthProvider'); return context; };
