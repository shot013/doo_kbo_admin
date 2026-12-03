import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);
dayjs.extend(timezone);

export const KST = 'Asia/Seoul';

export function formatKst(iso: string | null | undefined, pattern = 'MM/DD HH:mm'): string {
  if (!iso) return '-';
  return dayjs(iso).tz(KST).format(pattern);
}

export function formatPercent(rate: number | null | undefined, digits = 1): string {
  if (rate === null || rate === undefined) return '-';
  return `${(rate * 100).toFixed(digits)}%`;
}

export function formatMs(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return '-';
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}초` : `${Math.round(ms)}ms`;
}

export function formatCount(n: number | null | undefined): string {
  if (n === null || n === undefined) return '-';
  return n.toLocaleString('ko-KR');
}

/** 표 정렬용 비교. 빈 값(null)은 가장 작은 값으로 본다. */
export function compareNullable(a: number | null, b: number | null): number {
  const x = a ?? -Infinity;
  const y = b ?? -Infinity;
  return x === y ? 0 : x < y ? -1 : 1;
}

/** none: 요청이나 실행이 없어 판단할 값이 없다. 멈춘 것과 정상을 구분하려고 따로 둔다. */
export type Health = 'none' | 'ok' | 'warn' | 'bad';

/** 스크래핑 성공률 등급: 95% 이상 정상, 80% 이상 주의, 그 아래 오류. */
export function successHealth(rate: number | null): Health {
  if (rate === null) return 'none';
  if (rate >= 0.95) return 'ok';
  if (rate >= 0.8) return 'warn';
  return 'bad';
}

/** API 오류율(5xx) 등급: 1% 미만 정상, 5% 미만 주의, 그 이상 오류. */
export function errorRateHealth(rate: number | null): Health {
  if (rate === null) return 'none';
  if (rate < 0.01) return 'ok';
  if (rate < 0.05) return 'warn';
  return 'bad';
}

export const healthColor: Record<Health, string> = {
  none: 'default',
  ok: 'success',
  warn: 'warning',
  bad: 'error',
};
export const healthLabel: Record<Health, string> = {
  none: '데이터 없음',
  ok: '정상',
  warn: '주의',
  bad: '오류',
};
