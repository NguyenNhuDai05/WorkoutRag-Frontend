import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { useAuth } from '@/context/AuthContext';

import { routes } from '../paths';

type AdminGuardProps = {
  children: ReactNode;
};

export function AdminGuard({ children }: AdminGuardProps) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={routes.auth} replace state={{ from: location }} />;
  }

  if (role !== 'admin') {
    return <Navigate to={routes.dashboard} replace />;
  }

  return children;
}

