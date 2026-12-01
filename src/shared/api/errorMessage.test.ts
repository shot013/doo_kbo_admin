import { describe, expect, it } from 'vitest';
import { NETWORK_ERROR, TIMEOUT_ERROR, errorMessage, shouldRetry } from './errorMessage';

describe('errorMessage', () => {
  it('서버 원문 대신 한국어 문장을 돌려준다', () => {
    expect(errorMessage(400, 'range must not exceed 92 days')).toContain('92일');
    expect(errorMessage(NETWORK_ERROR)).toContain('연결하지 못했어요');
    expect(errorMessage(TIMEOUT_ERROR)).toContain('제때 대답하지');
    expect(errorMessage(503)).toContain('서버에 문제');
  });
});

describe('shouldRetry', () => {
  it('4xx는 다시 보내지 않고, 그 밖의 실패는 한 번만 다시 보낸다', () => {
    expect(shouldRetry(0, 400)).toBe(false);
    expect(shouldRetry(0, 503)).toBe(true);
    expect(shouldRetry(0, undefined)).toBe(true);
    expect(shouldRetry(1, 503)).toBe(false);
  });
});
