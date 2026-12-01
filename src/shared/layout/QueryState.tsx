import { Alert, Button, Empty, Skeleton } from 'antd';
import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';

/** 로딩, 오류(다시 시도), 빈 상태를 한 가지 모양으로 보인다. */
export function QueryState<T>({
  query,
  isEmpty,
  emptyText = '이 기간에는 데이터가 없어요.',
  children,
}: {
  query: UseQueryResult<T>;
  isEmpty?: (data: T) => boolean;
  emptyText?: string;
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <Skeleton active />;
  if (query.isError)
    return (
      <Alert
        type="error"
        showIcon
        message="데이터를 불러오지 못했어요."
        description={query.error.message}
        action={
          <Button size="small" onClick={() => void query.refetch()}>
            다시 시도
          </Button>
        }
      />
    );
  if (isEmpty?.(query.data)) return <Empty description={emptyText} />;
  return children(query.data);
}
