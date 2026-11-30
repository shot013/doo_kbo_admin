export interface Overview {
  from: string;
  to: string;
  server: {
    requestCount: number;
    serverErrorCount: number;
    errorRate: number | null;
    avgMs: number | null;
    p95Ms: number | null;
  };
  scrape: { runCount: number; failureCount: number; successRate: number | null };
  app?: { todayUserCount: number; yesterdayUserCount: number; errorCount: number };
  recentErrors: RecentError[];
}

export interface RecentError {
  source: 'server' | 'scrape' | 'app';
  occurredAt: string;
  title: string;
  message: string;
}
