import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest, setUnauthorizedHandler } from '../../shared/api/client';
import type { LoginResponse } from '../../shared/api/types';
import { tokenStorage } from '../../shared/auth/tokenStorage';

interface AuthValue {
  isLoggedIn: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setLoggedIn] = useState(() => tokenStorage.get() !== null);
  const navigate = useNavigate();

  const logout = useCallback(() => {
    tokenStorage.clear();
    setLoggedIn(false);
    navigate('/login', { replace: true });
  }, [navigate]);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  const login = useCallback(async (username: string, password: string) => {
    const res = await apiRequest<LoginResponse>('/admin/auth/login', {
      method: 'POST',
      body: { username, password },
    });
    tokenStorage.set(res.accessToken);
    setLoggedIn(true);
  }, []);

  const value = useMemo(() => ({ isLoggedIn, login, logout }), [isLoggedIn, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('AuthProvider 밖에서 useAuth를 썼어요.');
  return ctx;
}
