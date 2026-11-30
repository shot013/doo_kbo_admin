import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../shared/api/client';
import type { Interval, RangeQuery } from '../../shared/api/types';
import type {
  ApiScope,
  EndpointsResponse,
  ServerErrors,
  ServerTimeseries,
  StatusCodes,
} from './types';

type ScopedQuery = RangeQuery & { scope: ApiScope };
type SeriesQuery = ScopedQuery & { interval: Interval; method?: string; route?: string };
type CodesQuery = ScopedQuery & { interval: Interval };
type PageQuery = ScopedQuery & { page: number; limit: number };

export const serverKeys = {
  all: ['server'] as const,
  endpoints: (q: ScopedQuery) => [...serverKeys.all, 'endpoints', q] as const,
  timeseries: (q: SeriesQuery) => [...serverKeys.all, 'timeseries', q] as const,
  statusCodes: (q: CodesQuery) => [...serverKeys.all, 'status-codes', q] as const,
  errors: (q: PageQuery) => [...serverKeys.all, 'errors', q] as const,
};

export function useEndpoints(q: ScopedQuery) {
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

export function useStatusCodes(q: CodesQuery) {
  return useQuery({
    queryKey: serverKeys.statusCodes(q),
    queryFn: () => apiRequest<StatusCodes>('/admin/server/status-codes', { query: { ...q } }),
  });
}

export function useServerErrors(q: PageQuery) {
  return useQuery({
    queryKey: serverKeys.errors(q),
    queryFn: () => apiRequest<ServerErrors>('/admin/server/errors', { query: { ...q } }),
  });
}
