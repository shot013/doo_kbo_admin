import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import { useCallback } from 'react';
import { apiRequest } from '../../shared/api/client';
import type { Interval, Paginated } from '../../shared/api/types';
import type {
  ActionTimeseries,
  AppActions,
  AppError,
  AppErrorSummary,
  AppInstall,
  AppInstallEventCursor,
  AppInstallEvents,
  AppInstallSummary,
  AppMeta,
  AppQuery,
  AppScreens,
  AppStarts,
  ScreenReferrers,
} from './types';

type SeriesQuery = AppQuery & { interval: Interval };
type ErrorListQuery = AppQuery & { name?: string; page: number; limit: number };
type InstallListQuery = AppQuery & { page: number; limit: number };

/** 사용자 기록 창이 한 번에 받는 기록 수(서버 상한). */
export const INSTALL_EVENTS_LIMIT = 100;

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
  installs: (q: InstallListQuery) => [...appKeys.all, 'installs', q] as const,
  installSummary: (installId: string) => [...appKeys.all, 'install', installId] as const,
  installEvents: (installId: string, around: number | undefined) =>
    [...appKeys.all, 'install', installId, 'events', { around }] as const,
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

export function useAppInstalls(q: InstallListQuery) {
  return useQuery({
    queryKey: appKeys.installs(q),
    queryFn: () => apiRequest<Paginated<AppInstall>>('/admin/app/installs', { query: { ...q } }),
  });
}

const installPath = (installId: string) => `/admin/app/installs/${encodeURIComponent(installId)}`;

export function useInstallSummary(installId: string) {
  return useQuery({
    queryKey: appKeys.installSummary(installId),
    queryFn: () => apiRequest<AppInstallSummary>(installPath(installId)),
  });
}

/**
 * 한 설치의 기록. 묶음(페이지)마다 최신순이고, 앞 묶음이 더 새 기록이다.
 * 다음 묶음은 이전 기록 더 보기(before), 앞 묶음은 더 새 기록 보기(after)로 잇는다.
 * around가 있으면 그 기록이 보이는 자리부터 받는다.
 */
export function useInstallEvents(installId: string, around: number | undefined) {
  return useInfiniteQuery<
    AppInstallEvents,
    Error,
    InfiniteData<AppInstallEvents, AppInstallEventCursor>,
    ReturnType<typeof appKeys.installEvents>,
    AppInstallEventCursor
  >({
    queryKey: appKeys.installEvents(installId, around),
    queryFn: ({ pageParam }) =>
      apiRequest<AppInstallEvents>(`${installPath(installId)}/events`, {
        query: { limit: INSTALL_EVENTS_LIMIT, ...pageParam },
      }),
    initialPageParam: around === undefined ? {} : { around },
    getNextPageParam: (last): AppInstallEventCursor | undefined => {
      const oldest = last.items[last.items.length - 1];
      return last.hasOlder && oldest ? { before: oldest.id } : undefined;
    },
    getPreviousPageParam: (first): AppInstallEventCursor | undefined => {
      const newest = first.items[0];
      return first.hasNewer && newest ? { after: newest.id } : undefined;
    },
  });
}

/** 기록 창 새로고침: 요약과 기록을 처음 상태(최신 묶음, 또는 누른 오류 자리)로 다시 받는다. */
export function useResetInstallHistory(installId: string) {
  const client = useQueryClient();
  return useCallback(
    () => client.resetQueries({ queryKey: appKeys.installSummary(installId) }),
    [client, installId],
  );
}
