import type { UserRole } from '@/features/auth/types';

const AUTH_STORAGE_KEYS = {
  token: 'token',
  role: 'role',
  onboarding: 'hasCompletedOnboarding',
} as const;

export const authStorage = {
  getToken: () => sessionStorage.getItem(AUTH_STORAGE_KEYS.token),

  setToken: (token: string) => {
    sessionStorage.setItem(AUTH_STORAGE_KEYS.token, token);
  },

  getRole: (): UserRole | null => {
    const role = sessionStorage.getItem(AUTH_STORAGE_KEYS.role);
    return role === 'admin' || role === 'customer' ? role : null;
  },

  setRole: (role: UserRole) => {
    sessionStorage.setItem(AUTH_STORAGE_KEYS.role, role);
  },

  getOnboardingStatus: (): boolean | null => {
    const value = sessionStorage.getItem(AUTH_STORAGE_KEYS.onboarding);
    return value === null ? null : value === 'true';
  },

  setOnboardingStatus: (completed: boolean) => {
    sessionStorage.setItem(AUTH_STORAGE_KEYS.onboarding, String(completed));
  },

  clear: () => {
    Object.values(AUTH_STORAGE_KEYS).forEach((key) => sessionStorage.removeItem(key));
  },
};

