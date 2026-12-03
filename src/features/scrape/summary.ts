import type { ScrapeSource } from './types';

/** 실행 수로 가중한 평균 소요. 소요 시간이 비어 있는 소스는 빼고 계산한다. */
function weightedAvg(items: ScrapeSource[]): number | null {
  const timed = items.filter((i) => i.avgMs !== null);
  const runs = timed.reduce((s, i) => s + i.runCount, 0);
  return runs ? timed.reduce((s, i) => s + (i.avgMs ?? 0) * i.runCount, 0) / runs : null;
}

export function summarizeSources(items: ScrapeSource[]) {
  const runCount = items.reduce((s, i) => s + i.runCount, 0);
  const successCount = items.reduce((s, i) => s + i.successCount, 0);
  return {
    runCount,
    successRate: runCount ? successCount / runCount : null,
    avgMs: weightedAvg(items),
    itemsScraped: items.reduce((s, i) => s + i.itemsScraped, 0),
  };
}

/** 기간 안에 실패가 한 번이라도 있는 소스 이름(처음 나온 순서). */
export function failingSources(items: { sourceName: string; failureCount: number }[]): string[] {
  return [...new Set(items.filter((i) => i.failureCount > 0).map((i) => i.sourceName))];
}
