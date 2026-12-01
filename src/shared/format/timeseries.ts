import dayjs from 'dayjs';
import type { Interval, RangeQuery } from '../api/types';
import { formatKst, KST } from './format';

export type ChartRow = Record<string, string | number | null>;

export function timeLabel(iso: string, interval: Interval): string {
  return formatKst(iso, interval === 'hour' ? 'MM/DD HH시' : 'MM/DD');
}

/** 구간이 너무 많아지는 실수를 막는 상한(92일 × 24시간보다 넉넉하게). */
const MAX_BUCKETS = 2400;

/**
 * 조회 기간을 서버와 같은 한국 시간 경계의 구간 시작 시각(ISO UTC)으로 나눈다.
 * 서버는 기록이 있는 구간만 보내므로, 이 목록으로 빈 구간을 채운다.
 */
export function bucketTimes(range: RangeQuery, interval: Interval): string[] {
  const end = dayjs(range.to);
  const out: string[] = [];
  let t = dayjs(range.from).tz(KST).startOf(interval);
  while (t.isBefore(end) && out.length < MAX_BUCKETS) {
    out.push(t.toISOString());
    t = t.add(1, interval);
  }
  return out;
}

const timeKey = (iso: string) => dayjs(iso).valueOf();

/** 서버가 보내지 않은 빈 구간을 `empty`로 채워 구간마다 한 행씩, 시각 순으로 돌려준다. */
export function fillBuckets<T extends { time: string }>(
  items: T[],
  range: RangeQuery,
  interval: Interval,
  empty: (time: string) => T,
): T[] {
  const byTime = new Map(items.map((i) => [timeKey(i.time), i]));
  const out = bucketTimes(range, interval).map((t) => {
    const hit = byTime.get(timeKey(t));
    byTime.delete(timeKey(t));
    return hit ?? empty(t);
  });
  out.push(...byTime.values());
  return out.sort((a, b) => timeKey(a.time) - timeKey(b.time));
}

/**
 * {time, key, value} 행을 시각별 한 행(key마다 열)으로 펼친다.
 * `fill`을 주면 기간의 모든 구간을 만들고, 없는 칸은 0으로 채운다(건수 차트용).
 */
export function pivotByTime<T extends { time: string }>(
  rows: T[],
  keyOf: (r: T) => string,
  valueOf: (r: T) => number,
  interval: Interval,
  fill?: { range: RangeQuery; keys: string[] },
): ChartRow[] {
  const map = new Map<number, ChartRow>();
  const rowAt = (time: string) => {
    const k = timeKey(time);
    const row = map.get(k) ?? { time, label: timeLabel(time, interval) };
    map.set(k, row);
    return row;
  };
  if (fill) bucketTimes(fill.range, interval).forEach(rowAt);
  for (const r of rows) {
    const row = rowAt(r.time);
    const k = keyOf(r);
    row[k] = (Number(row[k]) || 0) + valueOf(r);
  }
  const out = [...map.entries()].sort(([a], [b]) => a - b).map(([, row]) => row);
  if (fill) for (const row of out) for (const k of fill.keys) row[k] ??= 0;
  return out;
}
