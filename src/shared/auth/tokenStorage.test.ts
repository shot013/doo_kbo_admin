import { afterEach, describe, expect, it, vi } from 'vitest';
import { tokenStorage } from './tokenStorage';

afterEach(() => {
  vi.restoreAllMocks();
  tokenStorage.clear();
});

describe('tokenStorage', () => {
  it('서버가 알려 준 만료 시각이 지나면 토큰이 없는 것으로 본다', () => {
    tokenStorage.set('abc', 60, 1_000);
    expect(tokenStorage.get(60_999)).toBe('abc');
    expect(tokenStorage.get(61_000)).toBeNull();
    expect(tokenStorage.isExpired(61_000)).toBe(true);
  });

  it('브라우저 저장소가 막혀도 이 탭에서는 토큰을 쓰고, 저장 실패를 알린다', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(tokenStorage.set('abc', 60)).toBe(false);
    expect(tokenStorage.get()).toBe('abc');
  });
});
