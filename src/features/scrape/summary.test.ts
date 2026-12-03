import { describe, expect, it } from 'vitest';
import { failingSources, summarizeSources } from './summary';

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

describe('failingSources', () => {
  it('실패가 있는 소스만 한 번씩 고른다', () => {
    const rows = [
      { sourceName: 'a', failureCount: 0 },
      { sourceName: 'b', failureCount: 2 },
      { sourceName: 'b', failureCount: 1 },
      { sourceName: 'c', failureCount: 1 },
    ];
    expect(failingSources(rows)).toEqual(['b', 'c']);
  });
});

describe('summarizeSources 빈 소요 시간', () => {
  it('소요 시간이 없는 소스는 평균에서 뺀다', () => {
    const base = {
      successCount: 1,
      failureCount: 0,
      successRate: 1,
      maxMs: null,
      itemsScraped: 0,
      lastRunAt: null,
      lastStatus: null,
    };
    const s = summarizeSources([
      { ...base, sourceName: 'a', runCount: 2, avgMs: 100 },
      { ...base, sourceName: 'b', runCount: 2, avgMs: null },
    ]);
    expect(s.avgMs).toBe(100);
  });
});
