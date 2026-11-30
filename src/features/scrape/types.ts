import type { Interval } from '../../shared/api/types';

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
