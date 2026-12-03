import dayjs, { type Dayjs } from 'dayjs';
import { KST } from '../format/format';
import type { Interval } from '../api/types';

export type PeriodPreset = 'today' | '7d' | '30d' | 'custom';

export interface Period {
  preset: PeriodPreset;
  from: string;
  to: string;
  /** 이 기간을 계산한 시각. 화면에 "기준 HH:mm"으로 보인다. */
  asOf: string;
}

/** 서버가 받는 가장 긴 조회 기간(일). 서버 admin-query.ts의 MAX_RANGE_DAYS와 같다. */
export const MAX_RANGE_DAYS = 92;

/**
 * 프리셋을 서버 조회 기간(ISO UTC)으로 바꾼다. 오늘은 한국 시간 자정부터.
 * 직접 고른 기간도 끝 날짜가 오늘이면 하루 끝이 아니라 지금까지로 잡는다.
 */
export function resolvePeriod(
  preset: PeriodPreset,
  now: Dayjs = dayjs(),
  custom?: [Dayjs, Dayjs],
): Period {
  const nowKst = now.tz(KST);
  const asOf = now.toISOString();
  if (preset === 'custom' && custom) {
    const end = custom[1].tz(KST, true).endOf('day');
    return {
      preset,
      from: custom[0].tz(KST, true).startOf('day').toISOString(),
      to: (end.isAfter(now) ? now : end).toISOString(),
      asOf,
    };
  }
  const days = preset === '30d' ? 30 : preset === '7d' ? 7 : 1;
  const from = nowKst.startOf('day').subtract(days - 1, 'day');
  return { preset, from: from.toISOString(), to: asOf, asOf };
}

/** 서버 기본 규칙과 같게 3일 이하면 시간 단위, 아니면 하루 단위. */
export function intervalFor(period: Pick<Period, 'from' | 'to'>): Interval {
  return dayjs(period.to).diff(dayjs(period.from), 'hour') <= 72 ? 'hour' : 'day';
}

/**
 * 고른 기간을 나타내는 값. 새로고침으로 기간 끝(to)만 지금으로 당겨진 것은 같은 기간으로 본다.
 * 표의 쪽 번호처럼 "기간을 바꾸면 처음으로" 돌릴 상태의 기준으로 쓴다.
 */
export function periodKey(period: Period): string {
  const endDay = period.preset === 'custom' ? dayjs(period.to).tz(KST).format('YYYY-MM-DD') : '';
  return `${period.preset}|${period.from}|${endDay}`;
}

/**
 * 달력에서 고를 수 없는 날. 미래 날짜와, 먼저 고른 날에서 서버 한도(92일)를 넘는 날이다.
 * 날짜는 한국 시간 달력 날짜로 비교한다.
 */
export function isDisabledDay(
  day: Dayjs,
  picked: Dayjs | undefined,
  now: Dayjs = dayjs(),
): boolean {
  const d = day.format('YYYY-MM-DD');
  if (d > now.tz(KST).format('YYYY-MM-DD')) return true;
  if (!picked) return false;
  const gap = Math.abs(dayjs(d).diff(dayjs(picked.format('YYYY-MM-DD')), 'day'));
  return gap >= MAX_RANGE_DAYS;
}
