import dayjs from 'dayjs';
import type { MockQuery } from './mockRegistry';
import type { Interval, Paginated } from './types';

export function mockRange(q: MockQuery) {
  const interval: Interval = q.interval === 'hour' ? 'hour' : 'day';
  return { from: String(q.from ?? ''), to: String(q.to ?? ''), interval };
}

/** 기간을 interval 단위 시각 목록(ISO)으로 나눈다. */
export function buckets(q: MockQuery): string[] {
  const from = dayjs(String(q.from ?? dayjs().subtract(7, 'day').toISOString()));
  const to = dayjs(String(q.to ?? dayjs().toISOString()));
  const unit = q.interval === 'hour' ? 'hour' : 'day';
  const out: string[] = [];
  for (let t = from.startOf(unit); t.isBefore(to) && out.length < 400; t = t.add(1, unit))
    out.push(t.toISOString());
  return out;
}

export const wave = (i: number, base: number, amp: number) =>
  Math.max(0, Math.round(base + amp * Math.sin(i / 1.7) + (i % 3) * amp * 0.2));

export const minutesAgo = (min: number) => dayjs().subtract(min, 'minute').toISOString();

export function paginate<T>(all: T[], q: MockQuery): Paginated<T> {
  const page = Number(q.page ?? 1);
  const limit = Number(q.limit ?? 20);
  return {
    data: all.slice((page - 1) * limit, page * limit),
    total: all.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(all.length / limit)),
  };
}
