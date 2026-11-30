// VITE_USE_MOCK=true일 때 서버 대신 응답하는 예시 데이터. 화면 시안과 로컬 개발용이며 운영 빌드에서는 쓰지 않는다.
import dayjs from 'dayjs';
import { ApiError } from './client';
import type {
  EndpointsResponse,
  Overview,
  Paginated,
  ScrapeError,
  ScrapeSourcesResponse,
  ScrapeTimeseries,
  ServerError,
  ServerTimeseries,
  StatusCodes,
} from './types';

type Query = Record<string, string | number | undefined>;

function buckets(q: Query): string[] {
  const from = dayjs(String(q.from ?? dayjs().subtract(7, 'day').toISOString()));
  const to = dayjs(String(q.to ?? dayjs().toISOString()));
  const unit = q.interval === 'hour' ? 'hour' : 'day';
  const out: string[] = [];
  for (let t = from.startOf(unit); t.isBefore(to) && out.length < 400; t = t.add(1, unit))
    out.push(t.toISOString());
  return out;
}
const wave = (i: number, base: number, amp: number) =>
  Math.max(0, Math.round(base + amp * Math.sin(i / 1.7) + (i % 3) * amp * 0.2));
const ago = (min: number) => dayjs().subtract(min, 'minute').toISOString();
function page<T>(all: T[], q: Query): Paginated<T> {
  const p = Number(q.page ?? 1);
  const limit = Number(q.limit ?? 20);
  return {
    data: all.slice((p - 1) * limit, p * limit),
    total: all.length,
    page: p,
    limit,
    totalPages: Math.max(1, Math.ceil(all.length / limit)),
  };
}

const endpoints: EndpointsResponse['items'] = [
  ['GET', '/games', 18390, 12, 9, 54, 210, 980],
  ['GET', '/games/:id/summary', 9812, 40, 118, 142, 640, 15020],
  ['GET', '/records/players', 7455, 31, 23, 98, 380, 2100],
  ['GET', '/teams/:code', 6021, 4, 0, 31, 95, 400],
  ['POST', '/action-logs', 4880, 2, 1, 22, 70, 300],
  ['GET', '/games/:id/relay', 1655, 6, 2, 77, 260, 1500],
].map(([method, route, requestCount, c4, c5, avgMs, p95Ms, maxMs]) => ({
  method: method as string,
  route: route as string,
  requestCount: requestCount as number,
  clientErrorCount: c4 as number,
  serverErrorCount: c5 as number,
  errorRate: (c5 as number) / (requestCount as number),
  avgMs: avgMs as number,
  p95Ms: p95Ms as number,
  maxMs: maxMs as number,
}));

const sources: ScrapeSourcesResponse['items'] = [
  ['KBO 경기 일정', 168, 168, 1200, 2800, 4032, 10],
  ['KBO 박스스코어', 168, 154, 6800, 21400, 12410, 10],
  ['KBO 문자중계', 168, 165, 4100, 9900, 18220, 10],
  ['KBO 순위', 84, 84, 900, 1600, 840, 190],
  ['KBO 선수 기록', 84, 82, 8200, 30100, 9604, 190],
  ['KBO 팀 기록', 84, 84, 1400, 2200, 1680, 190],
  ['네이버 일정', 168, 129, 2000, 5500, 3120, 10],
  ['네이버 라인업', 168, 167, 1800, 4000, 6880, 10],
  ['구장 날씨', 172, 172, 600, 1100, 2117, 5],
].map(([sourceName, runCount, successCount, avgMs, maxMs, itemsScraped, lastMin]) => ({
  sourceName: sourceName as string,
  runCount: runCount as number,
  successCount: successCount as number,
  failureCount: (runCount as number) - (successCount as number),
  successRate: (successCount as number) / (runCount as number),
  avgMs: avgMs as number,
  maxMs: maxMs as number,
  itemsScraped: itemsScraped as number,
  lastRunAt: ago(lastMin as number),
  lastStatus: (successCount as number) === (runCount as number) ? 'success' : 'success',
}));

const serverErrors: ServerError[] = [
  [
    8,
    500,
    'GET',
    '/games/:id/summary',
    '/games/20261130LGOB0/summary',
    'QueryFailedError: canceling statement due to statement timeout',
    'direct',
  ],
  [
    75,
    500,
    'GET',
    '/games/:id/summary',
    '/games/20261130SSHT0/summary',
    'QueryFailedError: canceling statement due to statement timeout',
    'cloudfront',
  ],
  [
    320,
    502,
    'GET',
    '/games',
    '/games?date=2026-11-30',
    'Bad Gateway (배포 중 재시작)',
    'cloudfront',
  ],
  [
    980,
    500,
    'GET',
    '/records/players',
    '/records/players?sortBy=avg',
    "TypeError: Cannot read properties of null (reading 'name')",
    'direct',
  ],
  [1500, 503, 'POST', '/action-logs', '/action-logs', 'Service Unavailable', 'direct'],
].map(([min, statusCode, method, route, path, message, via], i) => ({
  id: 100 - i,
  occurredAt: ago(min as number),
  statusCode: statusCode as number,
  method: method as string,
  route: route as string,
  path: path as string,
  message: message as string,
  via: via as 'direct' | 'cloudfront',
}));

const scrapeErrors: ScrapeError[] = [
  [55, 'KBO 박스스코어', 503, 'Service Unavailable · 3회 재시도 후 실패'],
  [180, '네이버 일정', 200, '파싱 실패: 표 구조 변경 (td 개수 7 → 8)'],
  [1250, '네이버 일정', 200, '파싱 실패: 표 구조 변경 (td 개수 7 → 8)'],
  [1440, 'KBO 선수 기록', null, 'timeout of 15000ms exceeded'],
  [2900, 'KBO 박스스코어', 503, 'Service Unavailable · 3회 재시도 후 실패'],
].map(([min, sourceName, httpStatusCode, errorMessage], i) => ({
  id: 500 - i,
  scrapedAt: ago(min as number),
  sourceName: sourceName as string,
  httpStatusCode: httpStatusCode as number | null,
  errorMessage: errorMessage as string,
  targetUrl: 'https://www.koreabaseball.com/...',
}));

export async function mockRequest<T>(
  path: string,
  method: string,
  query: Query = {},
  body?: unknown,
): Promise<T> {
  await new Promise((r) => setTimeout(r, 150));
  const q = query;
  const interval = (q.interval === 'hour' ? 'hour' : 'day') as 'hour' | 'day';
  const from = String(q.from ?? '');
  const to = String(q.to ?? '');
  const res = ((): unknown => {
    switch (path) {
      case '/admin/auth/login': {
        const b = body as { username?: string; password?: string };
        if (b.username === 'admin' && b.password)
          return { accessToken: 'mock-token', tokenType: 'Bearer', expiresIn: 43200 };
        throw new ApiError(401, '아이디 또는 비밀번호가 맞지 않아요.');
      }
      case '/admin/auth/me':
        return { username: 'admin' };
      case '/admin/overview':
        return {
          from,
          to,
          server: {
            requestCount: 48213,
            serverErrorCount: 153,
            errorRate: 0.0032,
            avgMs: 86,
            p95Ms: 412,
          },
          scrape: { runCount: 1264, failureCount: 59, successRate: 0.953 },
          recentErrors: [
            ...serverErrors.slice(0, 3).map((e) => ({
              source: 'server' as const,
              occurredAt: e.occurredAt,
              title: `${e.method} ${e.route}`,
              message: `${e.statusCode} · ${e.message}`,
            })),
            ...scrapeErrors.slice(0, 3).map((e) => ({
              source: 'scrape' as const,
              occurredAt: e.scrapedAt,
              title: e.sourceName,
              message: e.errorMessage,
            })),
          ].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)),
        } satisfies Overview as unknown;
      case '/admin/server/endpoints':
        return {
          from,
          to,
          totals: {
            requestCount: 48213,
            clientErrorCount: 95,
            serverErrorCount: 153,
            errorRate: 0.0032,
            avgMs: 86,
            p95Ms: 412,
            directCount: 39535,
            cloudfrontCount: 8678,
          },
          items: endpoints,
        };
      case '/admin/server/timeseries': {
        const scale = q.route ? 0.4 : 1;
        return {
          interval,
          items: buckets(q).map((time, i) => ({
            time,
            requestCount: Math.round(
              wave(i, q.interval === 'hour' ? 300 : 6800, q.interval === 'hour' ? 120 : 1500) *
                scale,
            ),
            serverErrorCount: wave(i + 2, 3, 3),
            avgMs: wave(i, 80, 25),
            p95Ms: wave(i, 380, 90),
          })),
        } satisfies ServerTimeseries;
      }
      case '/admin/server/status-codes':
        return {
          interval,
          items: buckets(q).flatMap((time, i) => [
            { time, statusCode: 200, count: wave(i, 6500, 1400) },
            { time, statusCode: 404, count: wave(i, 12, 8) },
            { time, statusCode: 500, count: wave(i + 3, 4, 4) },
            { time, statusCode: 502, count: i % 4 === 0 ? 2 : 0 },
          ]),
        } satisfies StatusCodes;
      case '/admin/server/errors':
        return page(serverErrors, q);
      case '/admin/scrape/sources':
        return { from, to, items: sources };
      case '/admin/scrape/timeseries':
        return {
          interval,
          items: buckets(q).flatMap((time, i) =>
            sources.map((s, si) => ({
              time,
              sourceName: s.sourceName,
              runCount: 24,
              failureCount: s.failureCount ? wave(i + si, s.failureCount / 7, 2) : 0,
              avgMs: s.avgMs,
            })),
          ),
        } satisfies ScrapeTimeseries;
      case '/admin/scrape/errors':
        return page(
          q.sourceName ? scrapeErrors.filter((e) => e.sourceName === q.sourceName) : scrapeErrors,
          q,
        );
      default:
        throw new ApiError(404, `목 데이터가 없는 경로예요: ${method} ${path}`);
    }
  })();
  return res as T;
}
