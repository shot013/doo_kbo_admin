import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../shared/api/client';
import type { Interval, RangeQuery } from '../../shared/api/types';
import type { DbQueriesResponse, DbSortBy, DbTimeseries } from './types';

type QueriesQuery = RangeQuery & { sortBy: DbSortBy; limit: number };
type SeriesQuery = RangeQuery & { interval: Interval; queryId?: string };

export const dbKeys = {
  all: ['db'] as const,
  queries: (q: QueriesQuery) => [...dbKeys.all, 'queries', q] as const,
  timeseries: (q: SeriesQuery) => [...dbKeys.all, 'timeseries', q] as const,
};

export function useDbQueries(q: QueriesQuery) {
  return useQuery({
    queryKey: dbKeys.queries(q),
    queryFn: () => apiRequest<DbQueriesResponse>('/admin/db/queries', { query: { ...q } }),
  });
}

export function useDbTimeseries(q: SeriesQuery, enabled = true) {
  return useQuery({
    queryKey: dbKeys.timeseries(q),
    queryFn: () => apiRequest<DbTimeseries>('/admin/db/timeseries', { query: { ...q } }),
    enabled,
  });
}
