import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../shared/api/client';
import type { Interval, Paginated, RangeQuery } from '../../shared/api/types';
import type { ScrapeError, ScrapeSourcesResponse, ScrapeTimeseries } from './types';

type ErrorQuery = RangeQuery & { sourceName?: string; page: number; limit: number };

export const scrapeKeys = {
  all: ['scrape'] as const,
  sources: (q: RangeQuery) => [...scrapeKeys.all, 'sources', q] as const,
  timeseries: (q: RangeQuery & { interval: Interval }) =>
    [...scrapeKeys.all, 'timeseries', q] as const,
  errors: (q: ErrorQuery) => [...scrapeKeys.all, 'errors', q] as const,
};

export function useScrapeSources(q: RangeQuery) {
  return useQuery({
    queryKey: scrapeKeys.sources(q),
    queryFn: () => apiRequest<ScrapeSourcesResponse>('/admin/scrape/sources', { query: { ...q } }),
  });
}

export function useScrapeTimeseries(q: RangeQuery & { interval: Interval }) {
  return useQuery({
    queryKey: scrapeKeys.timeseries(q),
    queryFn: () => apiRequest<ScrapeTimeseries>('/admin/scrape/timeseries', { query: { ...q } }),
  });
}

export function useScrapeErrors(q: ErrorQuery) {
  return useQuery({
    queryKey: scrapeKeys.errors(q),
    queryFn: () => apiRequest<Paginated<ScrapeError>>('/admin/scrape/errors', { query: { ...q } }),
  });
}
