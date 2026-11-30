import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../shared/api/client';
import type { Interval, Paginated } from '../../shared/api/types';
import type {
  ActionTimeseries,
  AppActions,
  AppError,
  AppErrorSummary,
  AppMeta,
  AppQuery,
  AppScreens,
  AppStarts,
  ScreenReferrers,
} from './types';

type SeriesQuery = AppQuery & { interval: Interval };
type ErrorListQuery = AppQuery & { name?: string; page: number; limit: number };

export const appKeys = {
  all: ['app'] as const,
  meta: () => [...appKeys.all, 'meta'] as const,
  starts: (q: SeriesQuery) => [...appKeys.all, 'starts', q] as const,
  screens: (q: AppQuery) => [...appKeys.all, 'screens', q] as const,
  referrers: (q: AppQuery & { name: string }) =>
    [...appKeys.all, 'screens', 'referrers', q] as const,
  actions: (q: AppQuery) => [...appKeys.all, 'actions', q] as const,
  actionSeries: (q: SeriesQuery & { names?: string }) =>
    [...appKeys.all, 'actions', 'timeseries', q] as const,
  errorSummary: (q: AppQuery) => [...appKeys.all, 'errors', 'summary', q] as const,
  errors: (q: ErrorListQuery) => [...appKeys.all, 'errors', q] as const,
};

export function useAppMeta() {
  return useQuery({
    queryKey: appKeys.meta(),
    queryFn: () => apiRequest<AppMeta>('/admin/app/meta'),
    staleTime: 10 * 60 * 1000,
  });
}

export function useAppStarts(q: SeriesQuery) {
  return useQuery({
    queryKey: appKeys.starts(q),
    queryFn: () => apiRequest<AppStarts>('/admin/app/starts', { query: { ...q } }),
  });
}

export function useAppScreens(q: AppQuery) {
  return useQuery({
    queryKey: appKeys.screens(q),
    queryFn: () => apiRequest<AppScreens>('/admin/app/screens', { query: { ...q } }),
  });
}

export function useScreenReferrers(q: AppQuery & { name: string | undefined }) {
  const name = q.name ?? '';
  return useQuery({
    queryKey: appKeys.referrers({ ...q, name }),
    queryFn: () =>
      apiRequest<ScreenReferrers>('/admin/app/screens/referrers', { query: { ...q, name } }),
    enabled: name !== '',
  });
}

export function useAppActions(q: AppQuery) {
  return useQuery({
    queryKey: appKeys.actions(q),
    queryFn: () => apiRequest<AppActions>('/admin/app/actions', { query: { ...q } }),
  });
}

export function useActionTimeseries(q: SeriesQuery & { names?: string }) {
  return useQuery({
    queryKey: appKeys.actionSeries(q),
    queryFn: () =>
      apiRequest<ActionTimeseries>('/admin/app/actions/timeseries', { query: { ...q } }),
    enabled: q.names !== '',
  });
}

export function useAppErrorSummary(q: AppQuery) {
  return useQuery({
    queryKey: appKeys.errorSummary(q),
    queryFn: () => apiRequest<AppErrorSummary>('/admin/app/errors/summary', { query: { ...q } }),
  });
}

export function useAppErrors(q: ErrorListQuery) {
  return useQuery({
    queryKey: appKeys.errors(q),
    queryFn: () => apiRequest<Paginated<AppError>>('/admin/app/errors', { query: { ...q } }),
  });
}
