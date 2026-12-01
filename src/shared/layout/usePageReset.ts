import { useCallback, useState } from 'react';

/**
 * 표의 쪽 번호. `resetKey`(기간, 범위, 필터를 이은 값)가 바뀌면 1쪽으로 돌아간다.
 * 기간을 바꿨는데 3쪽을 그대로 요청하면 빈 쪽이 "오류가 없어요"로 보이기 때문이다.
 */
export function usePageReset(resetKey: string): [number, (page: number) => void] {
  const [state, setState] = useState({ key: resetKey, page: 1 });
  const setPage = useCallback((page: number) => setState({ key: resetKey, page }), [resetKey]);
  return [state.key === resetKey ? state.page : 1, setPage];
}
