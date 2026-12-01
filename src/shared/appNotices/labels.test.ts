import { describe, expect, it } from 'vitest';
import { blockingNotice, periodText, statusInfo, targetText, typeInfo, untilText } from './labels';
import type { AppNotice } from './types';

function notice(o: Partial<AppNotice>): AppNotice {
  return {
    id: 1,
    type: 'etc',
    title: 't',
    message: 'm',
    enabled: true,
    startsAt: null,
    endsAt: null,
    minVersion: null,
    status: 'active',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    ...o,
  };
}

describe('blockingNotice', () => {
  it('노출 중인 것만 보고, 점검 > 강제 업데이트 > 그 외, 같은 종류는 최근 수정 순으로 고른다', () => {
    const items = [
      notice({ id: 1, type: 'etc' }),
      notice({ id: 2, type: 'force_update', minVersion: '2.1.0' }),
      notice({ id: 3, type: 'maintenance', status: 'scheduled' }),
      notice({ id: 4, type: 'maintenance', updatedAt: '2026-12-01T01:00:00.000Z' }),
      notice({ id: 5, type: 'maintenance', updatedAt: '2026-12-01T02:00:00.000Z' }),
    ];
    expect(blockingNotice(items)?.id).toBe(5);
    expect(blockingNotice(items.slice(0, 3))?.id).toBe(2);
    expect(blockingNotice([notice({ status: 'off' }), notice({ status: 'ended' })])).toBeNull();
    expect(blockingNotice([])).toBeNull();
  });
});

describe('표시 문구', () => {
  it('노출 기간을 한국 시간으로, 비운 쪽은 말로 보인다', () => {
    const s = '2026-12-02T17:00:00.000Z'; // 12/03 02:00 KST
    const e = '2026-12-02T21:00:00.000Z'; // 12/03 06:00 KST
    expect(periodText({ startsAt: s, endsAt: e })).toBe('12/03 02:00 ~ 12/03 06:00');
    expect(periodText({ startsAt: s, endsAt: null })).toBe('12/03 02:00부터 계속');
    expect(periodText({ startsAt: null, endsAt: e })).toBe('12/03 06:00까지');
    expect(periodText({ startsAt: null, endsAt: null })).toBe('켜 둔 동안 계속');
    expect(untilText({ endsAt: e })).toBe('12/03 06:00까지');
    expect(untilText({ endsAt: null })).toBe('끌 때까지');
  });

  it('대상 버전은 강제 업데이트만 최소 버전으로 보인다', () => {
    expect(targetText({ type: 'force_update', minVersion: '2.1.0' })).toBe('2.1.0 미만');
    expect(targetText({ type: 'maintenance', minVersion: null })).toBe('모든 버전');
  });

  it('모르는 종류와 상태는 원본 그대로 보인다', () => {
    expect(typeInfo('maintenance').label).toBe('점검');
    expect(typeInfo('new_type')).toEqual({ label: 'new_type', color: 'default' });
    expect(statusInfo('active').label).toBe('노출 중');
    expect(statusInfo('weird').label).toBe('weird');
  });
});
