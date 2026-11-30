import { describe, expect, it } from 'vitest';
import { isHeavyShare, sharePercent } from './share';

describe('share', () => {
  it('비중을 소수 한 자리 퍼센트로 바꾼다', () => {
    expect(sharePercent(0.3812)).toBe(38.1);
    expect(sharePercent(0)).toBe(0);
    expect(sharePercent(null)).toBe(0);
  });

  it('30%를 넘으면 무거운 쿼리로 본다', () => {
    expect(isHeavyShare(0.31)).toBe(true);
    expect(isHeavyShare(0.3)).toBe(false);
    expect(isHeavyShare(null)).toBe(false);
  });
});
