import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiRequest, setUnauthorizedHandler } from '../api/client';
import type { LoginResponse } from '../api/types';
import { tokenStorage } from './tokenStorage';

/** 로그인 화면으로 보낼 때 넘기는 값. from은 로그인 뒤 돌아갈 주소(? 뒤까지). */
export interface LoginState {
  from?: string;
  reason?: 'expired';
}

interface AuthValue {
  isLoggedIn: boolean;
  /** 브라우저가 저장소를 막아 이 탭에서만 로그인이 유지되는 상태. */
  storageBlocked: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setLoggedIn] = useState(() => tokenStorage.get() !== null);
  const [storageBlocked, setStorageBlocked] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const here = useRef('/');
  here.current = location.pathname + location.search;

  const logout = useCallback(() => {
    tokenStorage.clear();
    setLoggedIn(false);
    void navigate('/login', { replace: true });
  }, [navigate]);

  // 토큰이 끝나 튕길 때는 이유를 알리고, 로그인 뒤 보던 화면으로 돌아가게 한다.
  useEffect(
    () =>
      setUnauthorizedHandler(() => {
        const state: LoginState = { from: here.current, reason: 'expired' };
        void navigate('/login', { replace: true, state });
        setLoggedIn(false);
      }),
    [navigate],
  );

  const login = useCallback(async (username: string, password: string) => {
    const res = await apiRequest<LoginResponse>('/admin/auth/login', {
      method: 'POST',
      body: { username, password },
      redirectOnUnauthorized: false,
    });
    setStorageBlocked(!tokenStorage.set(res.accessToken, res.expiresIn));
    setLoggedIn(true);
  }, []);

  const value = useMemo(
    () => ({ isLoggedIn, storageBlocked, login, logout }),
    [isLoggedIn, storageBlocked, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('AuthProvider 밖에서 useAuth를 썼어요.');
  return ctx;
}
