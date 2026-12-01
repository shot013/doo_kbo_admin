import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../api/client';
import { usePeriod } from '../period/PeriodContext';
import type { AppNoticesResponse } from './types';

export const appNoticeKeys = {
  all: ['appNotices'] as const,
  /** 변경 뒤 무효화할 때 쓰는 앞부분. */
  lists: () => [...appNoticeKeys.all, 'list'] as const,
  list: (refreshedAt: string) => [...appNoticeKeys.lists(), refreshedAt] as const,
};

/** 공지는 많지 않으므로 한 번에 받는다(서버 최대 1000). 경고가 노출 중인 공지를 놓치지 않으려면 전체가 필요하다. */
export const NOTICE_LIST_LIMIT = 1000;

/**
 * 등록된 공지 전체. 앱 공지 화면과 개요 경고가 같은 캐시를 쓴다.
 * 키의 period.to는 기간 필터가 아니라 상단 새로고침(to가 바뀜) 때 다시 받기 위한 것이다.
 */
export function useAppNotices(enabled = true) {
  const { period } = usePeriod();
  return useQuery({
    queryKey: appNoticeKeys.list(period.to),
    queryFn: () =>
      apiRequest<AppNoticesResponse>('/admin/app-notices', {
        query: { page: 1, limit: NOTICE_LIST_LIMIT },
      }),
    refetchInterval: 60_000,
    enabled,
  });
}
