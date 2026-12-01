import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import { KST } from '../../shared/format/format';
import {
  compareVersion,
  confirmLead,
  isAboveLatest,
  latestVersion,
  previewPeriod,
  rangeError,
  toFormValues,
  toInput,
} from './form';
import type { AppNotice } from './types';

const S = '2026-12-02T17:00:00.000Z'; // 12/03(목) 02:00 KST
const E = '2026-12-02T21:00:00.000Z'; // 12/03(목) 06:00 KST

const notice: AppNotice = {
  id: 3,
  type: 'force_update',
  title: '업데이트가 필요해요',
  message: '새 버전에서만',
  enabled: true,
  startsAt: null,
  endsAt: E,
  minVersion: '2.1.0',
  status: 'active',
  createdAt: S,
  updatedAt: S,
};

describe('폼 값 변환', () => {
  it('공지를 폼 값으로, 폼 값을 다시 본문으로 바꾼다', () => {
    const v = toFormValues(notice);
    expect(v.range?.[0]).toBeNull();
    expect(v.range?.[1]?.toISOString()).toBe(E);
    expect(toInput({ ...v, title: '  업데이트가 필요해요 ' })).toEqual({
      type: 'force_update',
      title: '업데이트가 필요해요',
      message: '새 버전에서만',
      enabled: true,
      startsAt: null,
      endsAt: E,
      minVersion: '2.1.0',
    });
  });

  it('새 공지는 점검·꺼짐으로 시작하고, 강제 업데이트가 아니면 최소 버전을 보내지 않는다', () => {
    const v = toFormValues();
    expect(v).toMatchObject({ type: 'maintenance', enabled: false });
    expect(toInput({ ...v, title: 't', message: 'm', minVersion: '9.9.9' }).minVersion).toBeNull();
    expect(toInput({ ...v, title: 't', message: 'm' }).startsAt).toBeNull();
  });

  it('초 단위는 버린다', () => {
    const picked = dayjs('2026-12-02T17:00:42.123Z').tz(KST);
    expect(toInput({ ...toFormValues(), range: [picked, null] }).startsAt).toBe(S);
  });

  it('선택기는 브라우저 시간대와 관계없이 한국 시간으로 보이고 읽는다', () => {
    const v = toFormValues({ ...notice, startsAt: S });
    expect(v.range?.[0]?.format('YYYY-MM-DD HH:mm')).toBe('2026-12-03 02:00');
    // 시간대 정보 없이 고른 벽시계 값도 한국 시간으로 읽는다.
    const wall = dayjs('2026-12-03T02:00:00');
    expect(toInput({ ...v, range: [wall, null] }).startsAt).toBe(S);
  });

  it('종료가 시작보다 뒤가 아니면 막는다', () => {
    expect(rangeError([dayjs(E), dayjs(S)])).toBe('종료는 시작보다 뒤여야 해요.');
    expect(rangeError([dayjs(S), dayjs(S)])).not.toBeNull();
    expect(rangeError([dayjs(S), dayjs(E)])).toBeNull();
    expect(rangeError([null, dayjs(E)])).toBeNull();
    expect(rangeError(undefined)).toBeNull();
  });
});

describe('버전', () => {
  it('세 자리 숫자로 비교한다(문자열 비교가 아님)', () => {
    expect(compareVersion('2.10.0', '2.9.9')).toBeGreaterThan(0);
    expect(compareVersion('2.1.0', '2.1.0')).toBe(0);
    expect(compareVersion('1.9.0', '2.0.0')).toBeLessThan(0);
  });

  it('가장 높은 버전을 고르고, 최소 버전이 그보다 높으면 알린다', () => {
    expect(latestVersion(['2.0.1', '2.0.2+18', '2.0.10', 'x'])).toBe('2.0.10');
    expect(latestVersion([])).toBeNull();
    expect(isAboveLatest('2.1.0', '2.0.2')).toBe(true);
    expect(isAboveLatest('2.0.2', '2.0.2')).toBe(false);
    expect(isAboveLatest('2.1', '2.0.2')).toBe(false);
    expect(isAboveLatest('2.1.0', null)).toBe(false);
  });
});

describe('확인 창 문구', () => {
  it('기간과 대상을 문장으로 만든다', () => {
    const base = { type: 'maintenance' as const, minVersion: null };
    expect(confirmLead({ ...base, startsAt: S, endsAt: E })).toEqual({
      when: '12/03 02:00부터 06:00까지',
      who: '앱을 여는 모든 사용자가',
    });
    expect(confirmLead({ ...base, startsAt: S, endsAt: '2026-12-03T21:00:00.000Z' }).when).toBe(
      '12/03 02:00부터 12/04 06:00까지',
    );
    expect(confirmLead({ ...base, startsAt: S, endsAt: null }).when).toBe(
      '12/03 02:00부터 끌 때까지',
    );
    expect(confirmLead({ ...base, startsAt: null, endsAt: E }).when).toBe(
      '지금부터 12/03 06:00까지',
    );
    expect(
      confirmLead({ type: 'force_update', minVersion: '2.1.0', startsAt: null, endsAt: null }),
    ).toEqual({
      when: '지금부터 끌 때까지',
      who: '2.1.0보다 낮은 버전으로 앱을 여는 사용자가',
    });
  });
});

describe('미리보기 점검 시간', () => {
  it('점검이고 시작·종료가 모두 있을 때만 한국 시간으로 보인다', () => {
    expect(previewPeriod('maintenance', [dayjs(S).tz(KST), dayjs(E).tz(KST)])).toBe(
      '12월 3일(목) 02:00 ~ 06:00',
    );
    expect(
      previewPeriod('maintenance', [dayjs(S).tz(KST), dayjs('2026-12-03T21:00:00.000Z').tz(KST)]),
    ).toBe('12월 3일(목) 02:00 ~ 12월 4일(금) 06:00');
    expect(previewPeriod('etc', [dayjs(S), dayjs(E)])).toBeUndefined();
    expect(previewPeriod('maintenance', [dayjs(S), null])).toBeUndefined();
  });
});
