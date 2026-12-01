import type { Interval, Paginated } from '../../shared/api/types';

/** app: 앱 API만(기본), all: 관리자·지표 수집·운영·없는 주소까지 모든 요청. */
export type ApiScope = 'app' | 'all';

/** 서버가 라우트로 정한 분류. 명세는 지라 KAN-72 댓글. */
export type ApiCategory = 'app' | 'app-events' | 'admin' | 'ops' | 'unmatched';

export interface EndpointStat {
  method: string;
  route: string;
  category: ApiCategory;
  requestCount: number;
  clientErrorCount: number;
  serverErrorCount: number;
  errorRate: number | null;
  avgMs: number | null;
  p95Ms: number | null;
  maxMs: number | null;
}

export interface EndpointsResponse {
  from: string;
  to: string;
  scope: ApiScope;
  totals: Omit<EndpointStat, 'method' | 'route' | 'category' | 'maxMs'> & {
    directCount: number;
    cloudfrontCount: number;
  };
  items: EndpointStat[];
}

export interface ServerTimeseries {
  scope: ApiScope;
  interval: Interval;
  items: {
    time: string;
    requestCount: number;
    serverErrorCount: number;
    avgMs: number | null;
    p95Ms: number | null;
  }[];
}

export interface StatusCodes {
  scope: ApiScope;
  interval: Interval;
  items: { time: string; statusCode: number; count: number }[];
}

export interface ServerError {
  id: number;
  occurredAt: string;
  method: string;
  route: string;
  category: ApiCategory;
  path: string;
  statusCode: number;
  message: string | null;
  via: 'direct' | 'cloudfront';
}

export type ServerErrors = Paginated<ServerError> & { scope: ApiScope };
