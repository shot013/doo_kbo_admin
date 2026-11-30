import { useQuery } from '@tanstack/react-query';
import { apiRequest, type RequestOptions } from './client';

export function useApi<T>(path: string, query?: RequestOptions['query'], enabled = true) {
  return useQuery({
    queryKey: [path, query],
    queryFn: () => apiRequest<T>(path, { query }),
    enabled,
  });
}
