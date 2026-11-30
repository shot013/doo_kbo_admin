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
        requestCount: 48213,
        serverErrorCount: 153,
        errorRate: 0.0032,
        avgMs: 86,
        p95Ms: 412,
      },
      scrape: { runCount: 1264, failureCount: 59, successRate: 0.953 },
      app: { todayUserCount: 312, yesterdayUserCount: 289, errorCount: 184 },
      recentErrors: [
        {
          source: 'server',
          occurredAt: minutesAgo(8),
          title: 'GET /games/:id/summary',
          message: '500 · QueryFailedError: canceling statement due to statement timeout',
        },
        {
          source: 'app',
          occurredAt: minutesAgo(41),
          title: 'API_TIMEOUT · gameSummary',
          message: 'GET /games/:id/summary 15초 초과',
        },
        {
          source: 'scrape',
          occurredAt: minutesAgo(55),
          title: 'KBO 박스스코어',
          message: 'Service Unavailable · 3회 재시도 후 실패',
        },
        {
          source: 'server',
          occurredAt: minutesAgo(75),
          title: 'GET /games/:id/summary',
          message: '500 · QueryFailedError: canceling statement due to statement timeout',
        },
        {
          source: 'scrape',
          occurredAt: minutesAgo(180),
          title: '네이버 일정',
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
