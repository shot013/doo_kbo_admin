import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../shared/api/client';
import type { RangeQuery } from '../../shared/api/types';
import type { Overview } from './types';

export const overviewKeys = {
  all: ['overview'] as const,
  summary: (range: RangeQuery) => [...overviewKeys.all, range] as const,
};

export function useOverview(range: RangeQuery) {
  return useQuery({
    queryKey: overviewKeys.summary(range),
    queryFn: () => apiRequest<Overview>('/admin/overview', { query: { ...range } }),
  });
}
