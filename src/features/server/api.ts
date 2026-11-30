import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../shared/api/client';
import type { Interval, Paginated, RangeQuery } from '../../shared/api/types';
import type { EndpointsResponse, ServerError, ServerTimeseries, StatusCodes } from './types';

type SeriesQuery = RangeQuery & { interval: Interval; method?: string; route?: string };
type PageQuery = RangeQuery & { page: number; limit: number };

export const serverKeys = {
  all: ['server'] as const,
  endpoints: (q: RangeQuery) => [...serverKeys.all, 'endpoints', q] as const,
  timeseries: (q: SeriesQuery) => [...serverKeys.all, 'timeseries', q] as const,
  statusCodes: (q: RangeQuery & { interval: Interval }) =>
    [...serverKeys.all, 'status-codes', q] as const,
  errors: (q: PageQuery) => [...serverKeys.all, 'errors', q] as const,
};

export function useEndpoints(q: RangeQuery) {
  return useQuery({
    queryKey: serverKeys.endpoints(q),
    queryFn: () => apiRequest<EndpointsResponse>('/admin/server/endpoints', { query: { ...q } }),
  });
}

export function useServerTimeseries(q: SeriesQuery) {
  return useQuery({
    queryKey: serverKeys.timeseries(q),
    queryFn: () => apiRequest<ServerTimeseries>('/admin/server/timeseries', { query: { ...q } }),
  });
}

export function useStatusCodes(q: RangeQuery & { interval: Interval }) {
  return useQuery({
    queryKey: serverKeys.statusCodes(q),
    queryFn: () => apiRequest<StatusCodes>('/admin/server/status-codes', { query: { ...q } }),
  });
}

export function useServerErrors(q: PageQuery) {
  return useQuery({
    queryKey: serverKeys.errors(q),
    queryFn: () => apiRequest<Paginated<ServerError>>('/admin/server/errors', { query: { ...q } }),
  });
}
