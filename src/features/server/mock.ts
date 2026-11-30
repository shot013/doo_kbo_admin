import { registerMocks } from '../../shared/api/mockRegistry';
import { buckets, minutesAgo, mockRange, paginate, wave } from '../../shared/api/mockUtils';
import type {
  EndpointStat,
  EndpointsResponse,
  ServerError,
  ServerTimeseries,
  StatusCodes,
} from './types';

const ENDPOINTS: EndpointStat[] = (
  [
    ['GET', '/games', 18390, 12, 9, 54, 210, 980],
    ['GET', '/games/:id/summary', 9812, 40, 118, 142, 640, 15020],
    ['GET', '/records/players', 7455, 31, 23, 98, 380, 2100],
    ['GET', '/teams/:code', 6021, 4, 0, 31, 95, 400],
    ['POST', '/action-logs', 4880, 2, 1, 22, 70, 300],
    ['GET', '/games/:id/relay', 1655, 6, 2, 77, 260, 1500],
  ] as const
).map(([method, route, requestCount, clientErrorCount, serverErrorCount, avgMs, p95Ms, maxMs]) => ({
  method,
  route,
  requestCount,
  clientErrorCount,
  serverErrorCount,
  errorRate: serverErrorCount / requestCount,
  avgMs,
  p95Ms,
  maxMs,
}));

const ERRORS: ServerError[] = (
  [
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
  ] as const
).map(([min, statusCode, method, route, path, message, via], i) => ({
  id: 100 - i,
  occurredAt: minutesAgo(min),
  statusCode,
  method,
  route,
  path,
  message,
  via,
}));

registerMocks({
  '/admin/server/endpoints': (q): EndpointsResponse => ({
    ...mockRange(q),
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
    items: ENDPOINTS,
  }),
  '/admin/server/timeseries': (q): ServerTimeseries => {
    const { interval } = mockRange(q);
    const hourly = interval === 'hour';
    const scale = q.route ? 0.4 : 1;
    return {
      interval,
      items: buckets(q).map((time, i) => ({
        time,
        requestCount: Math.round(wave(i, hourly ? 300 : 6800, hourly ? 120 : 1500) * scale),
        serverErrorCount: wave(i + 2, 3, 3),
        avgMs: wave(i, 80, 25),
        p95Ms: wave(i, 380, 90),
      })),
    };
  },
  '/admin/server/status-codes': (q): StatusCodes => ({
    interval: mockRange(q).interval,
    items: buckets(q).flatMap((time, i) => [
      { time, statusCode: 200, count: wave(i, 6500, 1400) },
      { time, statusCode: 404, count: wave(i, 12, 8) },
      { time, statusCode: 500, count: wave(i + 3, 4, 4) },
      { time, statusCode: 502, count: i % 4 === 0 ? 2 : 0 },
    ]),
  }),
  '/admin/server/errors': (q) => paginate(ERRORS, q),
});
