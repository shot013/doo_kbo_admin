import { registerMocks } from '../../shared/api/mockRegistry';
import { buckets, mockRange, wave } from '../../shared/api/mockUtils';
import type { DbQueriesResponse, DbSortBy, DbTimeseries, QueryStat } from './types';

const RAW: [string, string, number, number, number][] = [
  [
    '-8123456789012345678',
    'SELECT "GameStat".* FROM "game_stats" "GameStat" INNER JOIN "games" "Game" ON "Game"."id" = "GameStat"."game_id" WHERE "GameStat"."game_id" = $1',
    9804,
    48,
    1820,
  ],
  [
    '4410293847561029384',
    'SELECT * FROM games WHERE game_date = $1 ORDER BY start_time',
    18390,
    6,
    120,
  ],
  [
    '771029384756102938',
    'SELECT * FROM season_batting_stats WHERE season_year = $1 ORDER BY avg DESC LIMIT $2',
    7455,
    11,
    340,
  ],
  [
    '-102938475610293847',
    'INSERT INTO request_metrics (bucket, method, route, request_count) VALUES ($1, $2, $3, $4) ON CONFLICT DO UPDATE SET request_count = request_metrics.request_count + EXCLUDED.request_count',
    10080,
    3,
    40,
  ],
  [
    '5561029384756102938',
    'INSERT INTO scrape_source_health (source, ok, error) VALUES ($1, $2, $3)',
    1264,
    2,
    15,
  ],
];

const TOTAL_MS = RAW.reduce((sum, [, , calls, avg]) => sum + calls * avg, 0);
const ITEMS: QueryStat[] = RAW.map(([queryId, query, calls, avgMs, maxMs]) => ({
  queryId,
  query,
  calls,
  avgMs,
  maxMs,
  totalMs: calls * avgMs,
  share: (calls * avgMs) / TOTAL_MS,
}));

registerMocks({
  '/admin/db/queries': (q): DbQueriesResponse => {
    const sortBy = (q.sortBy as DbSortBy | undefined) ?? 'totalMs';
    const items = [...ITEMS].sort((a, b) => (b[sortBy] ?? 0) - (a[sortBy] ?? 0));
    const calls = ITEMS.reduce((s, i) => s + i.calls, 0);
    return {
      ...mockRange(q),
      enabled: true,
      totals: { queryCount: 64, calls, avgMs: TOTAL_MS / calls, maxMs: 1820, totalMs: TOTAL_MS },
      items: items.slice(0, Number(q.limit ?? 20)),
    };
  },
  '/admin/db/timeseries': (q): DbTimeseries => {
    const { interval } = mockRange(q);
    const base = ITEMS.find((i) => i.queryId === q.queryId);
    const avg = base?.avgMs ?? 20;
    return {
      interval,
      items: buckets(q).map((time, i) => ({
        time,
        calls: wave(i, interval === 'hour' ? 300 : 6000, interval === 'hour' ? 100 : 1500),
        avgMs: wave(i, avg, avg * 0.3),
        totalMs: wave(i, avg * 300, avg * 90),
        maxMs: wave(i + 1, (base?.maxMs ?? 400) * 0.6, (base?.maxMs ?? 400) * 0.3),
      })),
    };
  },
});
