import { describe, expect, it } from 'vitest';
import { statusGroup } from './statusGroup';

describe('statusGroup', () => {
  it('상태 코드를 백 단위로 묶는다', () => {
    expect(statusGroup(404)).toBe('4xx');
    expect(statusGroup(502)).toBe('5xx');
  });
});
