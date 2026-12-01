import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../api/client';
import { usePeriod } from '../period/PeriodContext';
import type { ScrapeStatusResponse } from './types';

/**
 * 고른 기간과 관계없이 지금 기준. 개요와 스크래핑 화면이 같은 캐시를 쓴다.
 * 키의 period.to는 기간 필터가 아니라 상단 새로고침(to가 바뀜) 때 다시 받기 위한 것이다.
 */
export function useScrapeStatus() {
  const { period } = usePeriod();
  return useQuery({
    queryKey: ['scrapeStatus', period.to] as const,
    queryFn: () => apiRequest<ScrapeStatusResponse>('/admin/scrape/status'),
    refetchInterval: 60_000,
  });
}
