import { registerMocks } from '../../shared/api/mockRegistry';
import { buckets, minutesAgo, mockRange, paginate, wave } from '../../shared/api/mockUtils';
import type { ScrapeError, ScrapeSource, ScrapeSourcesResponse, ScrapeTimeseries } from './types';

const SOURCES: ScrapeSource[] = (
  [
    ['kbo-schedule', 168, 168, 1200, 2800, 4032, 10],
    ['naver-box-score', 168, 154, 6800, 21400, 12410, 10],
    ['naver-play-by-play', 168, 165, 4100, 9900, 18220, 10],
    ['kbo-team-rank', 20, 20, 900, 1600, 200, 2900],
    ['kbo-season-stats', 84, 82, 8200, 30100, 9604, 190],
    ['kbo-game-preview', 84, 84, 1400, 2200, 1680, 190],
    ['kbo-player-roster', 168, 167, 1800, 4000, 6880, 10],
  ] as const
).map(([sourceName, runCount, successCount, avgMs, maxMs, itemsScraped, lastMin]) => ({
  sourceName,
  runCount,
  successCount,
  failureCount: runCount - successCount,
  successRate: successCount / runCount,
  avgMs,
  maxMs,
  itemsScraped,
  lastRunAt: minutesAgo(lastMin),
  lastStatus: 'SUCCESS',
}));

const ERRORS: ScrapeError[] = (
  [
    [55, 'naver-box-score', 503, 'Service Unavailable · 3회 재시도 후 실패'],
    [180, 'kbo-schedule', 200, '파싱 실패: 표 구조 변경 (td 개수 7 → 8)'],
    [1250, 'kbo-schedule', 200, '파싱 실패: 표 구조 변경 (td 개수 7 → 8)'],
    [1440, 'kbo-season-stats', null, 'timeout of 15000ms exceeded'],
    [2900, 'naver-box-score', 503, 'Service Unavailable · 3회 재시도 후 실패'],
  ] as const
).map(([min, sourceName, httpStatusCode, errorMessage], i) => ({
  id: 500 - i,
  scrapedAt: minutesAgo(min),
  sourceName,
  httpStatusCode,
  errorMessage,
  targetUrl: 'https://www.koreabaseball.com/...',
}));

registerMocks({
  '/admin/scrape/sources': (q): ScrapeSourcesResponse => {
    const { from, to } = mockRange(q);
    return { from, to, items: SOURCES };
  },
  '/admin/scrape/timeseries': (q): ScrapeTimeseries => ({
    interval: mockRange(q).interval,
    items: buckets(q).flatMap((time, i) =>
      SOURCES.map((s, si) => ({
        time,
        sourceName: s.sourceName,
        runCount: 24,
        failureCount: s.failureCount ? wave(i + si, s.failureCount / 7, 2) : 0,
        avgMs: s.avgMs,
      })),
    ),
  }),
  '/admin/scrape/errors': (q) =>
    paginate(q.sourceName ? ERRORS.filter((e) => e.sourceName === q.sourceName) : ERRORS, q),
});
