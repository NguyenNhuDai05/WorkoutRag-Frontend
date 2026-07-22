import React, { createContext, useContext, useState } from 'react';

export type UserRole = 'User' | 'Admin';

type AuthContextType = {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
  role: UserRole;
  isAdmin: boolean;
  hasCompletedOnboarding: boolean;
  login: (newToken: string, hasCompleted?: boolean) => UserRole;
  setHasCompletedOnboarding: (value: boolean) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const decodeTokenPayload = (token: string | null): Record<string, unknown> | null => {
  if (!token) return null;
  try {
    const encodedPayload = token.split('.')[1];
    const normalizedPayload = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    const paddedPayload = normalizedPayload.padEnd(
      normalizedPayload.length + ((4 - normalizedPayload.length % 4) % 4),
      '='
    );
    return JSON.parse(atob(paddedPayload));
  } catch {
    return null;
  }
};

export const getRoleFromToken = (token: string | null): UserRole => {
  const payload = decodeTokenPayload(token);
  const rawRole = payload?.role
    ?? payload?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
  return typeof rawRole === 'string' && rawRole.toLowerCase() === 'admin' ? 'Admin' : 'User';
};

const decodeOnboardingStatus = (token: string | null): boolean => {
  if (!token) return false;
  try {
    const payload = decodeTokenPayload(token);
    if (!payload) return false;
    const flag = payload.hasCompletedOnboarding ?? payload.HasCompletedOnboarding;
    return flag === 'true' || flag === true;
  } catch {
    return false;
  }
};

const decodeUsername = (token: string | null): string | null => {
  if (!token) return null;
  try {
    const payload = decodeTokenPayload(token);
    if (!payload) return null;
    const rawUsername = payload.unique_name ?? payload.name;
    return typeof rawUsername === 'string' ? rawUsername : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    return sessionStorage.getItem('token');
  });

  const [hasCompletedOnboarding, setHasCompleted] = useState<boolean>(() => {
    const override = sessionStorage.getItem('hasCompletedOnboarding');
    if (override !== null) {
      return override === 'true';
    }
    const currentToken = sessionStorage.getItem('token');
    return decodeOnboardingStatus(currentToken);
  });

  const login = (newToken: string, hasCompletedOverride?: boolean) => {
    sessionStorage.setItem('token', newToken);
    setToken(newToken);

    let hasCompleted = hasCompletedOverride;
    if (hasCompleted === undefined) {
      hasCompleted = decodeOnboardingStatus(newToken);
    }
    sessionStorage.setItem('hasCompletedOnboarding', String(hasCompleted));
    setHasCompleted(hasCompleted);
    return getRoleFromToken(newToken);
  };

  const setHasCompletedOnboarding = (value: boolean) => {
    sessionStorage.setItem('hasCompletedOnboarding', String(value));
    setHasCompleted(value);
  };

  const logout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('hasCompletedOnboarding');
    setToken(null);
    setHasCompleted(false);
  };

  const isAuthenticated = !!token;
  const username = decodeUsername(token);
  const role = getRoleFromToken(token);
  const isAdmin = role === 'Admin';

  return (
    <AuthContext.Provider value={{ token, username, role, isAdmin, isAuthenticated, hasCompletedOnboarding, login, logout, setHasCompletedOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
