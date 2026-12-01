import { describe, expect, it } from 'vitest';
import {
  compareNullable,
  errorRateHealth,
  formatKst,
  formatMs,
  formatPercent,
  successHealth,
} from './format';

describe('format', () => {
  it('UTC 시각을 한국 시간으로 보인다', () => {
    expect(formatKst('2026-11-30T05:52:00Z')).toBe('11/30 14:52');
    expect(formatKst(null)).toBe('-');
  });
  it('비율과 시간을 표시용으로 바꾼다', () => {
    expect(formatPercent(0.0042, 2)).toBe('0.42%');
    expect(formatPercent(null)).toBe('-');
    expect(formatMs(86.4)).toBe('86ms');
    expect(formatMs(1820)).toBe('1.8초');
  });
  it('성공률과 오류율 등급을 나눈다', () => {
    expect(successHealth(0.968)).toBe('ok');
    expect(successHealth(0.917)).toBe('warn');
    expect(successHealth(0.768)).toBe('bad');
    expect(errorRateHealth(0.0042)).toBe('ok');
    expect(errorRateHealth(0.012)).toBe('warn');
    expect(errorRateHealth(0.08)).toBe('bad');
    expect(successHealth(null)).toBe('none');
    expect(errorRateHealth(null)).toBe('none');
  });
});

describe('compareNullable', () => {
  it('빈 값은 가장 작은 값으로 정렬한다', () => {
    expect([3, null, 1].sort(compareNullable)).toEqual([null, 1, 3]);
  });
});
