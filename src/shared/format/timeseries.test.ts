import { describe, expect, it } from 'vitest';
import { bucketTimes, fillBuckets, pivotByTime } from './timeseries';

// 11/30 00:00 ~ 03:00 KST
const range = { from: '2026-11-29T15:00:00.000Z', to: '2026-11-29T18:00:00.000Z' };

describe('bucketTimes', () => {
  it('한국 시간 정각 경계로 기간을 나눈다', () => {
    expect(bucketTimes({ from: '2026-11-29T15:20:00Z', to: range.to }, 'hour')).toEqual([
      '2026-11-29T15:00:00.000Z',
      '2026-11-29T16:00:00.000Z',
      '2026-11-29T17:00:00.000Z',
    ]);
  });

  it('하루 단위는 한국 시간 자정 경계다', () => {
    expect(
      bucketTimes({ from: '2026-11-28T15:00:00Z', to: '2026-11-30T03:00:00Z' }, 'day'),
    ).toEqual(['2026-11-28T15:00:00.000Z', '2026-11-29T15:00:00.000Z']);
  });
});

describe('fillBuckets', () => {
  it('서버가 빼먹은 구간을 채우고 시각 순으로 둔다', () => {
    const out = fillBuckets([{ time: '2026-11-29T17:00:00Z', n: 3 }], range, 'hour', (time) => ({
      time,
      n: 0,
    }));
    expect(out.map((r) => r.n)).toEqual([0, 0, 3]);
  });
});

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

  it('fill을 주면 모든 구간을 만들고 빈 칸은 0이다', () => {
    const out = pivotByTime(
      [{ time: '2026-11-29T16:00:00Z', code: '5xx', n: 2 }],
      (r) => r.code,
      (r) => r.n,
      'hour',
      { range, keys: ['4xx', '5xx'] },
    );
    expect(out.map((r) => [r['4xx'], r['5xx']])).toEqual([
      [0, 0],
      [0, 2],
      [0, 0],
    ]);
  });
});
