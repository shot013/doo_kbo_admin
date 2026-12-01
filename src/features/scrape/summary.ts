import type { ScrapeSource } from './types';

export function summarizeSources(items: ScrapeSource[]) {
  const runCount = items.reduce((s, i) => s + i.runCount, 0);
  const successCount = items.reduce((s, i) => s + i.successCount, 0);
  return {
    runCount,
    successRate: runCount ? successCount / runCount : null,
    avgMs: runCount ? items.reduce((s, i) => s + i.avgMs * i.runCount, 0) / runCount : null,
    itemsScraped: items.reduce((s, i) => s + i.itemsScraped, 0),
  };
}

/** 기간 안에 실패가 한 번이라도 있는 소스 이름(처음 나온 순서). */
export function failingSources(items: { sourceName: string; failureCount: number }[]): string[] {
  return [...new Set(items.filter((i) => i.failureCount > 0).map((i) => i.sourceName))];
}
