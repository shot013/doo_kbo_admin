import { Alert, Button, Empty, Skeleton, Typography } from 'antd';
import { ApiError } from '../api/client';
import type { ReactNode } from 'react';

/** QueryState가 읽는 조회 상태. useQuery와 useInfiniteQuery의 결과가 모두 맞는다. */
export interface QueryLike<T> {
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  data: T | undefined;
  refetch: () => Promise<unknown>;
}

/** 로딩, 오류(다시 시도), 빈 상태를 한 가지 모양으로 보인다. */
export function QueryState<T>({
  query,
  isEmpty,
  emptyText = '이 기간에는 데이터가 없어요.',
  emptyImage,
  errorText = '데이터를 불러오지 못했어요.',
  errorHint,
  skeleton = <Skeleton active />,
  keepDataOnError = false,
  children,
}: {
  query: QueryLike<T>;
  isEmpty?: (data: T) => boolean;
  emptyText?: ReactNode;
  /** 빈 상태 그림. 좁은 자리에서는 Empty.PRESENTED_IMAGE_SIMPLE을 준다. */
  emptyImage?: ReactNode;
  /** 오류 제목. 한 화면에 실패할 수 있는 자리가 여럿이면 어느 것인지 적는다. */
  errorText?: string;
  /** 오류 이유 뒤에 덧붙일 안내(이 자리를 못 보면 무엇을 할 수 없는지). */
  errorHint?: string;
  skeleton?: ReactNode;
  /**
   * 이미 받은 데이터가 있으면 오류여도 데이터를 그린다. 더 보기(다음 묶음) 실패를
   * 그 버튼 자리에서 따로 보이는 무한 조회에 쓴다.
   */
  keepDataOnError?: boolean;
  children: (data: T) => ReactNode;
}) {
  const { data } = query;
  if (query.isPending) return skeleton;
  if (query.isError && !(keepDataOnError && data !== undefined))
    return (
      <Alert
        type="error"
        showIcon
        message={errorText}
        description={
          <>
            {query.error?.message}
            {errorHint && ` ${errorHint}`}
            {query.error instanceof ApiError && query.error.detail && (
              <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                {query.error.detail}
              </Typography.Text>
            )}
          </>
        }
        action={
          <Button size="small" onClick={() => void query.refetch()}>
            다시 시도
          </Button>
        }
      />
    );
  if (data === undefined) return skeleton;
  if (isEmpty?.(data)) return <Empty image={emptyImage} description={emptyText} />;
  return children(data);
}
