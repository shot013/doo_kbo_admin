import { type MockQuery, registerMocks } from '../../shared/api/mockRegistry';
import { buckets, minutesAgo, mockRange, paginate, wave } from '../../shared/api/mockUtils';
import type {
  ApiCategory,
  ApiScope,
  EndpointStat,
  EndpointsResponse,
  ServerError,
  ServerTimeseries,
  StatusCodes,
} from './types';

// 예상도(프로젝트 파일 admin-server-app-api/, admin-api-feature-label/)와 같은 숫자. 앱 API 줄만 더하면 기본 보기 합계가 된다.
const ENDPOINTS: EndpointStat[] = (
  [
    ['GET', '/admin/server/endpoints', 'admin', 1284, 0, 0, 38, 120, 640],
    ['GET', '/admin/overview', 'admin', 1102, 3, 0, 95, 310, 1800],
    ['GET', '/admin/server/timeseries', 'admin', 986, 0, 0, 41, 140, 700],
    ['GET', '/admin/app/screens', 'admin', 512, 0, 0, 52, 180, 900],
    ['GET', '/admin/db/queries', 'admin', 431, 0, 0, 33, 110, 520],
    ['GET', '(unmatched)', 'unmatched', 377, 377, 0, 2, 5, 40],
    ['GET', '/games', 'app', 342, 1, 0, 54, 210, 980],
    ['POST', '/app-events', 'app-events', 268, 2, 1, 18, 60, 400],
    ['GET', '/game-summaries/:gameId', 'app', 205, 3, 2, 142, 640, 15020],
    ['GET', '/standings', 'app', 118, 0, 0, 29, 90, 300],
    ['GET', '/records/batters', 'app', 74, 0, 0, 98, 380, 2100],
    ['GET', '/teams/:code', 'app', 66, 1, 0, 31, 95, 400],
    ['GET', '/game-results/recent', 'app', 59, 0, 0, 44, 130, 600],
    ['GET', '/game-previews/:gameId', 'app', 48, 0, 0, 61, 200, 800],
    ['GET', '/player-movements', 'app', 37, 0, 0, 22, 70, 260],
    ['GET', '/players/:id', 'app', 31, 0, 0, 88, 310, 1200],
    ['GET', '/app-notices/active', 'app', 26, 0, 0, 6, 15, 90],
    ['POST', '/admin/auth/login', 'admin', 41, 6, 0, 120, 300, 450],
    ['POST', '/scrape/games', 'ops', 12, 0, 0, 2400, 5200, 6100],
  ] as const
).map(
  ([
    method,
    route,
    category,
    requestCount,
    clientErrorCount,
    serverErrorCount,
    avgMs,
    p95Ms,
    maxMs,
  ]) => ({
    method,
    route,
    category,
    requestCount,
    clientErrorCount,
    serverErrorCount,
    errorRate: serverErrorCount / requestCount,
    avgMs,
    p95Ms,
    maxMs,
  }),
);

const scopeOf = (q: MockQuery): ApiScope => (q.scope === 'all' ? 'all' : 'app');
const inScope = (scope: ApiScope, category: ApiCategory) => scope === 'all' || category === 'app';

function totalsOf(items: EndpointStat[]): EndpointsResponse['totals'] {
  const requestCount = items.reduce((n, i) => n + i.requestCount, 0);
  const serverErrorCount = items.reduce((n, i) => n + i.serverErrorCount, 0);
  const weighted = (k: 'avgMs' | 'p95Ms') =>
    Math.round(items.reduce((n, i) => n + (i[k] ?? 0) * i.requestCount, 0) / (requestCount || 1));
  const cloudfrontCount = Math.round(requestCount * 0.7);
  return {
    requestCount,
    clientErrorCount: items.reduce((n, i) => n + i.clientErrorCount, 0),
    serverErrorCount,
    errorRate: requestCount ? serverErrorCount / requestCount : 0,
    avgMs: weighted('avgMs'),
    p95Ms: weighted('p95Ms'),
    directCount: requestCount - cloudfrontCount,
    cloudfrontCount,
  };
}

const ERRORS: ServerError[] = (
  [
    [
      8,
      500,
      'GET',
      '/game-summaries/:gameId',
      '/game-summaries/20261130LGOB0',
      'QueryFailedError: canceling statement due to statement timeout',
      'direct',
    ],
    [
      75,
      500,
      'GET',
      '/game-summaries/:gameId',
      '/game-summaries/20261130SSHT0',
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
      '/records/batters',
      '/records/batters?sortBy=avg',
      "TypeError: Cannot read properties of null (reading 'name')",
      'direct',
    ],
    [1500, 503, 'POST', '/app-events', '/app-events', 'Service Unavailable', 'direct'],
  ] as const
).map(([min, statusCode, method, route, path, message, via], i) => ({
  id: 100 - i,
  occurredAt: minutesAgo(min),
  statusCode,
  method,
  route,
  category: route === '/app-events' ? 'app-events' : 'app',
  path,
  message,
  via,
}));

registerMocks({
  '/admin/server/endpoints': (q): EndpointsResponse => {
    const scope = scopeOf(q);
    const items = ENDPOINTS.filter((i) => inScope(scope, i.category));
    return { ...mockRange(q), scope, totals: totalsOf(items), items };
  },
  '/admin/server/timeseries': (q): ServerTimeseries => {
    const { interval } = mockRange(q);
    const scope = scopeOf(q);
    const hourly = interval === 'hour';
    const row = ENDPOINTS.find((i) => i.method === q.method && i.route === q.route);
    if (row && !inScope(scope, row.category)) return { scope, interval, items: [] };
    const base = scope === 'all' ? 850 : 130;
    const scale = row ? 0.3 : 1;
    return {
      scope,
      interval,
      items: buckets(q).map((time, i) => ({
        time,
        requestCount: Math.round(wave(i, hourly ? base / 24 : base, base / 5) * scale),
        serverErrorCount: i % 3 === 0 ? 1 : 0,
        avgMs: wave(i, 70, 20),
        p95Ms: wave(i, 290, 80),
      })),
    };
  },
  '/admin/server/status-codes': (q): StatusCodes => {
    const scope = scopeOf(q);
    const all = scope === 'all';
    return {
      scope,
      interval: mockRange(q).interval,
      items: buckets(q).flatMap((time, i) => [
        { time, statusCode: 200, count: wave(i, all ? 800 : 125, all ? 150 : 25) },
        { time, statusCode: 404, count: all ? wave(i, 55, 15) : wave(i, 1, 1) },
        { time, statusCode: 500, count: i % 3 === 0 ? 1 : 0 },
        { time, statusCode: 502, count: i % 4 === 0 ? 1 : 0 },
      ]),
    };
  },
  '/admin/server/errors': (q) => {
    const scope = scopeOf(q);
    return {
      ...paginate(
        ERRORS.filter((e) => inScope(scope, e.category)),
        q,
      ),
      scope,
    };
  },
});
