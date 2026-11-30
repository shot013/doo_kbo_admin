import { describe, expect, it } from 'vitest';
import { summarizeSources } from './summary';

const base = {
  failureCount: 0,
  maxMs: 0,
  itemsScraped: 1,
  lastRunAt: null,
  lastStatus: null,
  successRate: null,
};

describe('summarizeSources', () => {
  it('합계는 실행 횟수로 가중 평균한다', () => {
    const s = summarizeSources([
      { ...base, sourceName: 'a', runCount: 3, successCount: 3, avgMs: 100 },
      { ...base, sourceName: 'b', runCount: 1, successCount: 0, avgMs: 500 },
    ]);
    expect(s).toEqual({ runCount: 4, successRate: 0.75, avgMs: 200, itemsScraped: 2 });
  });
  it('실행이 없으면 비율은 null', () => {
    expect(summarizeSources([]).successRate).toBeNull();
  });
});
