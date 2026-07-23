import type { UserRole } from '@/features/auth/types';

type JwtPayload = Record<string, unknown>;

const decodeBase64Url = (value: string): string => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  return decodeURIComponent(
    atob(padded)
      .split('')
      .map((character) => `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`)
      .join(''),
  );
};

export const decodeJwtPayload = (token: string | null): JwtPayload | null => {
  if (!token) return null;

  try {
    const payload = token.split('.')[1];
    return payload ? (JSON.parse(decodeBase64Url(payload)) as JwtPayload) : null;
  } catch {
    return null;
  }
};

export const getJwtUsername = (token: string | null): string | null => {
  const payload = decodeJwtPayload(token);
  const username = payload?.unique_name ?? payload?.name;
  return typeof username === 'string' ? username : null;
};

export const getJwtRole = (token: string | null): UserRole | null => {
  const payload = decodeJwtPayload(token);
  const role =
    payload?.role ??
    payload?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

  if (role === 'Admin' || role === 'admin') return 'admin';
  if (role === 'Customer' || role === 'customer') return 'customer';
  return null;
};

export const getJwtOnboardingStatus = (token: string | null): boolean => {
  const payload = decodeJwtPayload(token);
  const completed =
    payload?.hasCompletedOnboarding ?? payload?.HasCompletedOnboarding;
  return completed === true || completed === 'true';
};

