import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, apiRequest } from '../../../shared/api/client';
import type { RangeQuery } from '../../../shared/api/types';
import type {
  AskGrade,
  AskGradeResult,
  AskListQuery,
  AskNext,
  AskNextQuery,
  AskQuestionDetail,
  AskQuestionPage,
  AskSummary,
} from './types';

const BASE = '/admin/ask-record';
const questionPath = (id: string) => `${BASE}/questions/${encodeURIComponent(id)}`;

export const askKeys = {
  all: ['app', 'ask'] as const,
  summary: (q: RangeQuery) => [...askKeys.all, 'summary', q] as const,
  lists: () => [...askKeys.all, 'list'] as const,
  list: (q: AskListQuery) => [...askKeys.lists(), q] as const,
  nexts: () => [...askKeys.all, 'next'] as const,
  next: (q: AskNextQuery) => [...askKeys.nexts(), q] as const,
  detail: (id: string) => [...askKeys.all, 'detail', id] as const,
};

const nextOptions = (q: AskNextQuery) => ({
  queryKey: askKeys.next(q),
  queryFn: () => apiRequest<AskNext>(`${BASE}/questions/next`, { query: { ...q } }),
});

export function useAskSummary(q: RangeQuery) {
  return useQuery({
    queryKey: askKeys.summary(q),
    queryFn: () => apiRequest<AskSummary>(`${BASE}/summary`, { query: { ...q } }),
  });
}

/** 쪽이나 거르기를 바꾸는 동안 앞 목록을 남겨, 거르기 단추가 사라졌다 나타나지 않게 한다. */
export function useAskQuestions(q: AskListQuery) {
  return useQuery({
    queryKey: askKeys.list(q),
    queryFn: () => apiRequest<AskQuestionPage>(`${BASE}/questions`, { query: { ...q } }),
    placeholderData: keepPreviousData,
  });
}

/** 한 질문의 내용. 부를 때마다 서버가 저장된 SQL을 다시 실행한다. */
export function useAskQuestion(id: string) {
  return useQuery({
    queryKey: askKeys.detail(id),
    queryFn: () => apiRequest<AskQuestionDetail>(questionPath(id)),
  });
}

export function useNextUngraded(q: AskNextQuery) {
  return useQuery(nextOptions(q));
}

/** 다음 채점 전 질문을 지금 상태로 다시 찾는다(채점을 저장한 직후). */
export function useFindNextUngraded() {
  const client = useQueryClient();
  return (q: AskNextQuery) => client.fetchQuery({ ...nextOptions(q), staleTime: 0 });
}

/** 채점 저장. 표를 다시 찾지 않도록 질문 내용은 다시 받지 않고 채점만 고친다. */
export function useGradeQuestion() {
  const client = useQueryClient();
  const refreshCounts = () => {
    void client.invalidateQueries({ queryKey: askKeys.lists() });
    void client.invalidateQueries({ queryKey: askKeys.nexts() });
    void client.invalidateQueries({ queryKey: [...askKeys.all, 'summary'] });
  };
  return useMutation({
    mutationFn: ({ id, grade }: { id: string; grade: AskGrade }) =>
      apiRequest<AskGradeResult>(`${questionPath(id)}/grade`, { method: 'POST', body: { grade } }),
    onSuccess: (_res, { id, grade }) => {
      client.setQueryData<AskQuestionDetail>(askKeys.detail(id), (d) => d && { ...d, grade });
      refreshCounts();
    },
    onError: (error, { id }) => {
      // 창을 열어 둔 사이 90일이 지나 지워진 질문. 다시 받아 지워졌다고 알린다.
      if (error instanceof ApiError && error.status === 404) {
        void client.invalidateQueries({ queryKey: askKeys.detail(id) });
        refreshCounts();
      }
    },
  });
}
