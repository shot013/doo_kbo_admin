import { describe, expect, it } from 'vitest';
import { errorStatusRows, statusGroup } from './statusGroup';

describe('statusGroup', () => {
  it('상태 코드를 백 단위로 묶는다', () => {
    expect(statusGroup(404)).toBe('4xx');
    expect(statusGroup(502)).toBe('5xx');
  });
});

describe('errorStatusRows', () => {
  it('4xx와 5xx 행만 남긴다', () => {
    const rows = [
      { statusCode: 200 },
      { statusCode: 304 },
      { statusCode: 404 },
      { statusCode: 503 },
    ];
    expect(errorStatusRows(rows).map((r) => r.statusCode)).toEqual([404, 503]);
  });
});
