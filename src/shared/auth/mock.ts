import { ApiError } from '../api/client';
import { registerMocks } from '../api/mockRegistry';
import type { LoginResponse } from '../api/types';

// 예시 데이터 모드 전용 테스트 계정. 운영 관리자 계정은 서버 .env에만 있고 여기와 무관하다.
export const MOCK_ACCOUNT = { username: 'test-admin', password: 'test1234' } as const;

registerMocks({
  '/admin/auth/login': (_q, body): LoginResponse => {
    const b = body as { username?: string; password?: string };
    if (b.username === MOCK_ACCOUNT.username && b.password === MOCK_ACCOUNT.password)
      return { accessToken: 'mock-token', tokenType: 'Bearer', expiresIn: 43200 };
    throw new ApiError(401, '아이디 또는 비밀번호가 맞지 않아요.');
  },
  '/admin/auth/me': () => ({ username: MOCK_ACCOUNT.username }),
});
