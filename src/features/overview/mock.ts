import { registerMocks } from '../../shared/api/mockRegistry';
import { minutesAgo, mockRange } from '../../shared/api/mockUtils';
import type { Overview } from './types';

registerMocks({
  '/admin/overview': (q): Overview => {
    const { from, to } = mockRange(q);
    return {
      from,
      to,
      server: {
        requestCount: 912,
        serverErrorCount: 2,
        errorRate: 2 / 912,
        avgMs: 72,
        p95Ms: 291,
      },
      scrape: { runCount: 1264, failureCount: 59, successRate: 0.953 },
      db: {
        calls: 46993,
        avgMs: 13.4,
        slowestQuery: {
          queryId: '-8123456789012345678',
          query: 'SELECT s.*, g.home_team FROM game_summaries s JOIN games g ON g.id = s.game_id',
          maxMs: 1820,
        },
      },
      app: { todayUserCount: 312, yesterdayUserCount: 289, errorCount: 184 },
      recentErrors: [
        {
          source: 'server',
          occurredAt: minutesAgo(8),
          title: 'GET /game-summaries/:gameId',
          message: '500 · QueryFailedError: canceling statement due to statement timeout',
        },
        {
          source: 'app',
          occurredAt: minutesAgo(41),
          title: 'api_error · gameSummary',
          message: 'connectionTimeout',
        },
        {
          source: 'scrape',
          occurredAt: minutesAgo(55),
          title: 'naver-box-score',
          message: 'Service Unavailable · 3회 재시도 후 실패',
        },
        {
          source: 'server',
          occurredAt: minutesAgo(75),
          title: 'GET /game-summaries/:gameId',
          message: '500 · QueryFailedError: canceling statement due to statement timeout',
        },
        {
          source: 'scrape',
          occurredAt: minutesAgo(180),
          title: 'kbo-schedule',
          message: '파싱 실패: 표 구조 변경 (td 개수 7 → 8)',
        },
        {
          source: 'server',
          occurredAt: minutesAgo(320),
          title: 'GET /games',
          message: '502 · Bad Gateway (배포 중 재시작)',
        },
      ],
    };
  },
});
