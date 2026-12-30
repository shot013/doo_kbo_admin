import {
  Alert,
  Button,
  Card,
  Empty,
  Grid,
  Segmented,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useRef } from 'react';
import { formatCount, formatKst } from '../../../shared/format/format';
import { QueryState, type QueryLike } from '../../../shared/layout/QueryState';
import { EMPTY_TEXT, GRADE_LABEL, OLDER_HINT, ratingLabel, rowExtras } from './display';
import { GradeTag, StatusText } from './tags';
import type { AskFilter, AskQuestion, AskQuestionPage } from './types';

const { Text } = Typography;

/** 채점 창이 닫힌 뒤 목록 위에 남기는 알림. */
export interface ListNotice {
  /** done: 마지막 채점 전 질문을 끝냈다. failed: 저장하는 동안 창을 닫았는데 저장하지 못했다. */
  kind: 'done' | 'failed';
  item: AskQuestion;
}

function QuestionLink({ q, onOpen }: { q: AskQuestion; onOpen: (q: AskQuestion) => void }) {
  return (
    <Button
      type="link"
      style={{
        padding: 0,
        height: 'auto',
        whiteSpace: 'normal',
        textAlign: 'left',
        wordBreak: 'keep-all',
        overflowWrap: 'anywhere',
      }}
      onClick={(ev) => {
        ev.stopPropagation();
        onOpen(q);
      }}
    >
      {q.question}
    </Button>
  );
}

function wideColumns(onOpen: (q: AskQuestion) => void): ColumnsType<AskQuestion> {
  return [
    { title: '시각', dataIndex: 'askedAt', width: 130, render: (v: string) => formatKst(v) },
    {
      title: '질문',
      key: 'question',
      render: (_, q) => (
        <Space size={[8, 4]} wrap>
          <QuestionLink q={q} onOpen={onOpen} />
          {q.suggestion && <Tag style={{ margin: 0 }}>추천 질문</Tag>}
        </Space>
      ),
    },
    {
      title: '결과',
      key: 'status',
      width: 160,
      render: (_, q) => <StatusText status={q.status} />,
    },
    { title: '사용자 평가', key: 'rating', width: 130, render: (_, q) => ratingLabel(q.rating) },
    { title: '채점', key: 'grade', width: 120, render: (_, q) => <GradeTag q={q} /> },
  ];
}

/** 좁은 화면은 질문과 채점 두 칸만 두고 나머지는 질문 아래에 적는다. */
function narrowColumns(onOpen: (q: AskQuestion) => void): ColumnsType<AskQuestion> {
  return [
    {
      title: '질문',
      key: 'question',
      render: (_, q) => (
        <>
          <div>
            <QuestionLink q={q} onOpen={onOpen} />
          </div>
          <Text type="secondary" style={{ fontSize: 13, wordBreak: 'keep-all' }}>
            {formatKst(q.askedAt)} · <StatusText status={q.status} />
            {rowExtras(q)}
          </Text>
        </>
      ),
    },
    { title: '채점', key: 'grade', width: 96, render: (_, q) => <GradeTag q={q} /> },
  ];
}

function Notice({
  notice,
  onClose,
  onOpen,
}: {
  notice: ListNotice;
  onClose: () => void;
  onOpen: (q: AskQuestion) => void;
}) {
  // 아래쪽 질문을 채점하다 끝나도 알림이 보이게 화면을 올린다.
  const box = useRef<HTMLDivElement>(null);
  // 새 Chrome의 scrollIntoView는 Promise를 돌려주므로, effect가 그것을 돌려주지 않게 중괄호로 감싼다.
  useEffect(() => {
    void box.current?.scrollIntoView?.({ block: 'nearest' });
  }, [notice]);
  const { kind, item } = notice;
  const done = kind === 'done';
  return (
    <div ref={box} style={{ scrollMarginTop: 24 }}>
      <Alert
        type={done ? 'success' : 'error'}
        showIcon
        closable
        onClose={onClose}
        message={done ? '이 기간의 질문을 모두 채점했어요.' : '채점을 저장하지 못했어요.'}
        description={
          done
            ? `마지막 질문을 "${item.grade ? GRADE_LABEL[item.grade] : ''}"으로 저장했어요. ${OLDER_HINT}`
            : '질문을 다시 열어 채점해 주세요.'
        }
        action={
          <Button size="small" type="link" onClick={() => onOpen(item)}>
            {done ? '앞 질문 보기' : '질문 다시 열기'}
          </Button>
        }
      />
    </div>
  );
}

export function QuestionListCard({
  query,
  loading,
  filter,
  onFilter,
  page,
  onPage,
  openId,
  onOpen,
  notice,
  onCloseNotice,
}: {
  query: QueryLike<AskQuestionPage>;
  /** 새 쪽이나 거르기를 받는 동안 앞 목록을 흐리게 보인다. */
  loading: boolean;
  filter: AskFilter;
  onFilter: (f: AskFilter) => void;
  page: number;
  onPage: (page: number) => void;
  openId: string | undefined;
  onOpen: (q: AskQuestion) => void;
  notice: ListNotice | null;
  onCloseNotice: () => void;
}) {
  const narrow = !Grid.useBreakpoint().md;
  // "채점 전"의 마지막 쪽을 다 채점하면 그 쪽이 없어진다. 빈 쪽 대신 남은 마지막 쪽을 보인다.
  const lastPage = loading ? undefined : query.data?.totalPages;
  useEffect(() => {
    if (lastPage !== undefined && page > Math.max(1, lastPage)) onPage(Math.max(1, lastPage));
  }, [lastPage, page, onPage]);
  return (
    <Card title="질문 목록">
      <QueryState
        query={query}
        errorText="질문 목록을 불러오지 못했어요."
        skeleton={<Skeleton active paragraph={{ rows: 6 }} />}
      >
        {(d) => (
          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0, 1fr)' }}>
            {notice && <Notice notice={notice} onClose={onCloseNotice} onOpen={onOpen} />}
            <div>
              <Segmented<AskFilter>
                value={filter}
                onChange={onFilter}
                options={[
                  { value: 'all', label: `전체 ${formatCount(d.counts.all)}` },
                  { value: 'ungraded', label: `채점 전 ${formatCount(d.counts.ungraded)}` },
                  { value: 'wrong', label: `틀림 ${formatCount(d.counts.wrong)}` },
                ]}
              />
            </div>
            <Text type="secondary">
              질문을 누르면 채점 창이 열려요. 추천 질문과 오류는 채점하지 않아요.
            </Text>
            <Table<AskQuestion>
              rowKey="id"
              dataSource={d.data}
              loading={loading}
              tableLayout={narrow ? 'fixed' : 'auto'}
              locale={{
                emptyText: (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                      <>
                        {EMPTY_TEXT[filter]}
                        {filter !== 'wrong' && (
                          <>
                            <br />
                            {OLDER_HINT}
                          </>
                        )}
                      </>
                    }
                  />
                ),
              }}
              rowClassName={(q) => (q.id === openId ? 'ant-table-row-selected' : '')}
              onRow={(q) => ({ onClick: () => onOpen(q), style: { cursor: 'pointer' } })}
              pagination={{
                current: d.page,
                pageSize: d.limit,
                total: d.total,
                onChange: onPage,
                showSizeChanger: false,
              }}
              columns={narrow ? narrowColumns(onOpen) : wideColumns(onOpen)}
            />
          </div>
        )}
      </QueryState>
    </Card>
  );
}
