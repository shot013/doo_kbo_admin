import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, type LoginState } from './AuthContext';
import { tokenStorage } from './tokenStorage';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  const state: LoginState = {
    from: location.pathname + location.search,
    reason: tokenStorage.isExpired() ? 'expired' : undefined,
  };
  if (!isLoggedIn) return <Navigate to="/login" replace state={state} />;
  return children;
}
