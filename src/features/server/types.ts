import type { Interval } from '../../shared/api/types';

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
