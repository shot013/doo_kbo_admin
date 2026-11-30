import { describe, expect, it } from 'vitest';
import { ApiError } from '../../shared/api/client';
import { loginErrorMessage } from './loginError';

describe('loginErrorMessage', () => {
  it('상태 코드별 로그인 오류 문구', () => {
    expect(loginErrorMessage(new ApiError(401, ''))).toContain('맞지 않아요');
    expect(loginErrorMessage(new ApiError(429, ''))).toContain('10분');
    expect(loginErrorMessage(new Error('x'))).toContain('다시 시도');
  });
});
