export interface Overview {
  from: string;
  to: string;
  /** 앱 API만 센다(scope 생략 = app, 지라 KAN-72). */
  server: {
    requestCount: number;
    serverErrorCount: number;
    errorRate: number | null;
    avgMs: number | null;
    p95Ms: number | null;
  };
  scrape: { runCount: number; failureCount: number; successRate: number | null };
  /** 2단계 서버(KAN-41) 배포 전에는 없다. */
  db?: {
    calls: number;
    avgMs: number | null;
    slowestQuery: { queryId: string; query: string; maxMs: number | null } | null;
  };
  app?: { todayUserCount: number; yesterdayUserCount: number; errorCount: number };
  recentErrors: RecentError[];
}

export interface RecentError {
  source: 'server' | 'scrape' | 'app';
  occurredAt: string;
  title: string;
  message: string;
}
