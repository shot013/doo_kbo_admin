import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import '../format/format';
import { intervalFor, periodKey, resolvePeriod } from './period';

const now = dayjs('2026-11-30T06:00:00Z'); // 한국 15:00

describe('resolvePeriod', () => {
  it('오늘은 한국 시간 자정부터 지금까지', () => {
    expect(resolvePeriod('today', now)).toMatchObject({
      from: '2026-11-29T15:00:00.000Z',
      to: '2026-11-30T06:00:00.000Z',
    });
  });
  it('7일은 오늘 포함 7일', () => {
    expect(resolvePeriod('7d', now).from).toBe('2026-11-23T15:00:00.000Z');
  });
  it('기간 길이로 묶음 단위를 정한다', () => {
    expect(intervalFor(resolvePeriod('today', now))).toBe('hour');
    expect(intervalFor(resolvePeriod('30d', now))).toBe('day');
  });
});

describe('periodKey', () => {
  it('새로고침으로 끝 시각만 바뀌면 같은 기간이고, 프리셋이 바뀌면 다르다', () => {
    const a = resolvePeriod('7d', dayjs('2026-11-30T03:00:00Z'));
    const b = resolvePeriod('7d', dayjs('2026-11-30T03:05:00Z'));
    expect(periodKey(a)).toBe(periodKey(b));
    expect(periodKey(resolvePeriod('today', dayjs('2026-11-30T03:00:00Z')))).not.toBe(periodKey(a));
  });
});
