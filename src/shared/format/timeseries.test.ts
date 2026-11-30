import { describe, expect, it } from 'vitest';
import { pivotByTime } from './timeseries';

describe('pivotByTime', () => {
  it('상태 코드 행을 시각별 열로 펼치고 같은 키는 더한다', () => {
    const rows = [
      { time: '2026-11-30T01:00:00Z', code: '5xx', n: 2 },
      { time: '2026-11-30T00:00:00Z', code: '4xx', n: 5 },
      { time: '2026-11-30T01:00:00Z', code: '5xx', n: 1 },
    ];
    const out = pivotByTime(
      rows,
      (r) => r.code,
      (r) => r.n,
      'hour',
    );
    expect(out).toEqual([
      { time: '2026-11-30T00:00:00Z', label: '11/30 09시', '4xx': 5 },
      { time: '2026-11-30T01:00:00Z', label: '11/30 10시', '5xx': 3 },
    ]);
  });
});
