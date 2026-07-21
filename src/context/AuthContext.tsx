import React, { createContext, useContext, useState } from 'react';

type AuthContextType = {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  login: (newToken: string, hasCompleted?: boolean) => void;
  setHasCompletedOnboarding: (value: boolean) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const decodeOnboardingStatus = (token: string | null): boolean => {
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const flag = payload.hasCompletedOnboarding ?? payload.HasCompletedOnboarding;
    return flag === 'true' || flag === true;
  } catch {
    return false;
  }
};

const decodeUsername = (token: string | null): string | null => {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.unique_name || payload.name || null;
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

  return (
    <AuthContext.Provider value={{ token, username, isAuthenticated, hasCompletedOnboarding, login, logout, setHasCompletedOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};