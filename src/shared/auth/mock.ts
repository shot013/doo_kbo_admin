import { ApiError } from '../api/client';
import { registerMocks } from '../api/mockRegistry';
import type { LoginResponse } from '../api/types';

registerMocks({
  '/admin/auth/login': (_q, body): LoginResponse => {
    const b = body as { username?: string; password?: string };
    if (b.username === 'admin' && b.password)
      return { accessToken: 'mock-token', tokenType: 'Bearer', expiresIn: 43200 };
    throw new ApiError(401, '아이디 또는 비밀번호가 맞지 않아요.');
  },
  '/admin/auth/me': () => ({ username: 'admin' }),
});
