const KEY = 'doo_admin_token';
const EXPIRES_KEY = 'doo_admin_token_expires_at';

interface Stored {
  token: string;
  /** 만료 시각(ms). 서버가 알려 준 expiresIn으로 계산한다. 모르면 null. */
  expiresAt: number | null;
}

// 브라우저 저장소가 막혀 있어도 이 탭에서는 로그인이 유지되게 메모리에도 든다.
let memory: Stored | null = null;

function read(): Stored | null {
  if (memory) return memory;
  try {
    const token = localStorage.getItem(KEY);
    if (!token) return null;
    return { token, expiresAt: Number(localStorage.getItem(EXPIRES_KEY)) || null };
  } catch {
    return null;
  }
}

export const tokenStorage = {
  /** 만료된 토큰은 없는 것으로 본다. */
  get(now = Date.now()): string | null {
    const s = read();
    if (!s) return null;
    if (s.expiresAt !== null && now >= s.expiresAt) return null;
    return s.token;
  },
  /** 토큰이 있었지만 만료 시각이 지났는지. 로그인 화면에서 이유를 알리는 데 쓴다. */
  isExpired(now = Date.now()): boolean {
    const s = read();
    return s !== null && s.expiresAt !== null && now >= s.expiresAt;
  },
  /** 브라우저 저장소에 저장했으면 true. false면 새로 고치면 다시 로그인해야 한다. */
  set(token: string, expiresInSec?: number, now = Date.now()): boolean {
    memory = { token, expiresAt: expiresInSec ? now + expiresInSec * 1000 : null };
    try {
      localStorage.setItem(KEY, token);
      if (memory.expiresAt) localStorage.setItem(EXPIRES_KEY, String(memory.expiresAt));
      else localStorage.removeItem(EXPIRES_KEY);
      return true;
    } catch {
      return false;
    }
  },
  clear(): void {
    memory = null;
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem(EXPIRES_KEY);
    } catch {
      // 저장소를 쓸 수 없으면 메모리만 지운다.
    }
  },
};
