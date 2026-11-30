import { registerMocks } from '../../shared/api/mockRegistry';
import { buckets, minutesAgo, mockRange, paginate, wave } from '../../shared/api/mockUtils';
import type { ScrapeError, ScrapeSource, ScrapeSourcesResponse, ScrapeTimeseries } from './types';

const SOURCES: ScrapeSource[] = (
  [
    ['KBO 경기 일정', 168, 168, 1200, 2800, 4032, 10],
    ['KBO 박스스코어', 168, 154, 6800, 21400, 12410, 10],
    ['KBO 문자중계', 168, 165, 4100, 9900, 18220, 10],
    ['KBO 순위', 84, 84, 900, 1600, 840, 190],
    ['KBO 선수 기록', 84, 82, 8200, 30100, 9604, 190],
    ['KBO 팀 기록', 84, 84, 1400, 2200, 1680, 190],
    ['네이버 일정', 168, 129, 2000, 5500, 3120, 10],
    ['네이버 라인업', 168, 167, 1800, 4000, 6880, 10],
    ['구장 날씨', 172, 172, 600, 1100, 2117, 5],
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
  lastStatus: 'success',
}));

const ERRORS: ScrapeError[] = (
  [
    [55, 'KBO 박스스코어', 503, 'Service Unavailable · 3회 재시도 후 실패'],
    [180, '네이버 일정', 200, '파싱 실패: 표 구조 변경 (td 개수 7 → 8)'],
    [1250, '네이버 일정', 200, '파싱 실패: 표 구조 변경 (td 개수 7 → 8)'],
    [1440, 'KBO 선수 기록', null, 'timeout of 15000ms exceeded'],
    [2900, 'KBO 박스스코어', 503, 'Service Unavailable · 3회 재시도 후 실패'],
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
