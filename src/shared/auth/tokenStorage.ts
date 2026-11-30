const KEY = 'doo_admin_token';

export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(KEY, token);
    } catch {
      // 저장소를 쓸 수 없으면 이번 탭에서만 로그인 상태가 유지되지 않는다.
    }
  },
  clear(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // 무시
    }
  },
};
