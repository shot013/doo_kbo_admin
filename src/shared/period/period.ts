import dayjs, { type Dayjs } from 'dayjs';
import { KST } from '../format/format';
import type { Interval } from '../api/types';

export type PeriodPreset = 'today' | '7d' | '30d' | 'custom';

export interface Period {
  preset: PeriodPreset;
  from: string;
  to: string;
}

/** 프리셋을 서버 조회 기간(ISO UTC)으로 바꾼다. 오늘은 한국 시간 자정부터. */
export function resolvePeriod(
  preset: PeriodPreset,
  now: Dayjs = dayjs(),
  custom?: [Dayjs, Dayjs],
): Period {
  const nowKst = now.tz(KST);
  if (preset === 'custom' && custom) {
    return {
      preset,
      from: custom[0].tz(KST, true).startOf('day').toISOString(),
      to: custom[1].tz(KST, true).endOf('day').toISOString(),
    };
  }
  const days = preset === '30d' ? 30 : preset === '7d' ? 7 : 1;
  const from = nowKst.startOf('day').subtract(days - 1, 'day');
  return { preset, from: from.toISOString(), to: now.toISOString() };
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
  return period.preset === 'custom'
    ? `custom|${period.from}|${period.to}`
    : `${period.preset}|${period.from}`;
}
