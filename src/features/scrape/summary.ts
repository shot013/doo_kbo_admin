import type { ScrapeSource } from '../../shared/api/types';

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
