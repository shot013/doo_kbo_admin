export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type Interval = 'hour' | 'day';

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
}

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
  recentErrors: {
    source: 'server' | 'scrape';
    occurredAt: string;
    title: string;
    message: string;
  }[];
}

export interface EndpointStat {
  method: string;
  route: string;
  requestCount: number;
  clientErrorCount: number;
  serverErrorCount: number;
  errorRate: number;
  avgMs: number;
  p95Ms: number;
  maxMs: number;
}

export interface EndpointsResponse {
  from: string;
  to: string;
  totals: Omit<EndpointStat, 'method' | 'route' | 'maxMs'> & {
    directCount: number;
    cloudfrontCount: number;
  };
  items: EndpointStat[];
}

export interface ServerTimeseries {
  interval: Interval;
  items: {
    time: string;
    requestCount: number;
    serverErrorCount: number;
    avgMs: number;
    p95Ms: number;
  }[];
}

export interface StatusCodes {
  interval: Interval;
  items: { time: string; statusCode: number; count: number }[];
}

export interface ServerError {
  id: number;
  occurredAt: string;
  method: string;
  route: string;
  path: string;
  statusCode: number;
  message: string;
  via: 'direct' | 'cloudfront';
}

export interface ScrapeSource {
  sourceName: string;
  runCount: number;
  successCount: number;
  failureCount: number;
  successRate: number | null;
  avgMs: number;
  maxMs: number;
  itemsScraped: number;
  lastRunAt: string | null;
  lastStatus: string | null;
}

export interface ScrapeSourcesResponse {
  from: string;
  to: string;
  items: ScrapeSource[];
}

export interface ScrapeTimeseries {
  interval: Interval;
  items: {
    time: string;
    sourceName: string;
    runCount: number;
    failureCount: number;
    avgMs: number;
  }[];
}

export interface ScrapeError {
  id: number;
  sourceName: string;
  scrapedAt: string;
  httpStatusCode: number | null;
  errorMessage: string;
  targetUrl: string;
}
