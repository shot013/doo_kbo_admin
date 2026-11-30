import type { Interval } from '../api/types';
import { formatKst } from './format';

export function timeLabel(iso: string, interval: Interval): string {
  return formatKst(iso, interval === 'hour' ? 'MM/DD HH시' : 'MM/DD');
}

/** {time, key, value} 행을 시각별 한 행(key마다 열)으로 펼친다. */
export function pivotByTime<T extends { time: string }>(
  rows: T[],
  keyOf: (r: T) => string,
  valueOf: (r: T) => number,
  interval: Interval,
): Record<string, string | number>[] {
  const map = new Map<string, Record<string, string | number>>();
  for (const r of rows) {
    const row = map.get(r.time) ?? { time: r.time, label: timeLabel(r.time, interval) };
    const k = keyOf(r);
    row[k] = (Number(row[k]) || 0) + valueOf(r);
    map.set(r.time, row);
  }
  return [...map.values()].sort((a, b) => String(a.time).localeCompare(String(b.time)));
}
