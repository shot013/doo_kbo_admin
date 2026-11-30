import { ApiError } from '../../shared/api/client';

export function loginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return '아이디 또는 비밀번호가 맞지 않아요.';
    if (error.status === 429) return '로그인을 여러 번 틀려서 10분 동안 로그인할 수 없어요.';
  }
  return '로그인하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
}
