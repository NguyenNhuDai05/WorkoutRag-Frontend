import React, { createContext, useContext, useEffect, useState } from 'react';
import type { UserRole } from '../api/types';
import { userApi } from '../api/userApi';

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

const decodePayload = (token: string | null): Record<string, unknown> | null => {
  if (!token) return null;
  try { return JSON.parse(atob(token.split('.')[1])) as Record<string, unknown>; } catch { return null; }
};
const decodeOnboardingStatus = (token: string | null): boolean => {
  const payload = decodePayload(token); const flag = payload?.hasCompletedOnboarding ?? payload?.HasCompletedOnboarding;
  return flag === 'true' || flag === true;
};
const decodeUsername = (token: string | null): string | null => {
  const payload = decodePayload(token); const value = payload?.unique_name ?? payload?.name;
  return typeof value === 'string' ? value : null;
};
const decodeRole = (token: string | null): UserRole | null => {
  const payload = decodePayload(token);
  const value = payload?.role ?? payload?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
  if (value === 'Admin' || value === 'admin') return 'admin';
  if (value === 'Customer' || value === 'customer') return 'customer';
  return null;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem('token'));
  const [role, setRole] = useState<UserRole | null>(() => {
    const stored = sessionStorage.getItem('role');
    return stored === 'admin' || stored === 'customer' ? stored : decodeRole(sessionStorage.getItem('token'));
  });
  const [hasCompletedOnboarding, setHasCompleted] = useState<boolean>(() => {
    const override = sessionStorage.getItem('hasCompletedOnboarding');
    return override !== null ? override === 'true' : decodeOnboardingStatus(sessionStorage.getItem('token'));
  });
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(
    () => Boolean(token) && role === 'customer',
  );
  const login = (newToken: string, hasCompletedOverride?: boolean, roleOverride?: UserRole) => {
    sessionStorage.setItem('token', newToken); setToken(newToken);
    const nextRole = roleOverride ?? decodeRole(newToken);
    if (nextRole) sessionStorage.setItem('role', nextRole); setRole(nextRole);
    const completed = hasCompletedOverride ?? decodeOnboardingStatus(newToken);
    sessionStorage.setItem('hasCompletedOnboarding', String(completed)); setHasCompleted(completed);
    setIsCheckingOnboarding(nextRole === 'customer');
  };
  const setHasCompletedOnboarding = (value: boolean) => { sessionStorage.setItem('hasCompletedOnboarding', String(value)); setHasCompleted(value); };
  const logout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('role');
    sessionStorage.removeItem('hasCompletedOnboarding');
    localStorage.removeItem('workout_generator_draft');
    setToken(null);
    setRole(null);
    setHasCompleted(false);
    setIsCheckingOnboarding(false);
  };
  useEffect(() => { const handleUnauthorized = () => { sessionStorage.removeItem('role'); setToken(null); setRole(null); setHasCompleted(false); setIsCheckingOnboarding(false); }; window.addEventListener('workoutrag:unauthorized', handleUnauthorized); return () => window.removeEventListener('workoutrag:unauthorized', handleUnauthorized); }, []);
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
        sessionStorage.setItem('hasCompletedOnboarding', String(completed));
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

  return <AuthContext.Provider value={{ token, username: decodeUsername(token), role, isAuthenticated: !!token, hasCompletedOnboarding, isCheckingOnboarding, login, logout, setHasCompletedOnboarding }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used within an AuthProvider'); return context; };
