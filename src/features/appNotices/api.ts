import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../../shared/api/client';
import { appNoticeKeys, useAppNotices } from '../../shared/appNotices/api';
import type { AppNotice, AppNoticeDeleteResponse, AppNoticeInput, AppVersionsMeta } from './types';

export const appNoticesKeys = {
  ...appNoticeKeys,
  appVersions: () => [...appNoticeKeys.all, 'appVersions'] as const,
};

export { useAppNotices };

/** 지금 사용자들이 쓰는 앱 버전 목록(최소 버전 경고용). 실패해도 폼은 그대로 쓴다. */
export function useAppVersions() {
  return useQuery({
    queryKey: appNoticesKeys.appVersions(),
    queryFn: () => apiRequest<AppVersionsMeta>('/admin/app/meta'),
    staleTime: 10 * 60 * 1000,
    retry: false,
  });
}

function useInvalidateList() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: appNoticesKeys.lists() });
}

/** 등록(id 없음) 또는 수정. 수정은 보낸 필드만 바뀐다(켜기·끄기는 { enabled }). */
export function useSaveNotice() {
  const invalidate = useInvalidateList();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: Partial<AppNoticeInput> }) =>
      apiRequest<AppNotice>(id === undefined ? '/admin/app-notices' : `/admin/app-notices/${id}`, {
        method: 'POST',
        body: input,
      }),
    onSuccess: invalidate,
  });
}

export function useDeleteNotice() {
  const invalidate = useInvalidateList();
  return useMutation({
    mutationFn: (id: number) =>
      apiRequest<AppNoticeDeleteResponse>(`/admin/app-notices/${id}/delete`, { method: 'POST' }),
    onSuccess: invalidate,
  });
}
