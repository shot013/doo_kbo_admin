import { Card, Col, Row, Skeleton, Statistic, Table, Typography } from 'antd';
import { formatCount, formatPercent } from '../../../shared/format/format';
import { QueryState, type QueryLike } from '../../../shared/layout/QueryState';
import { progress, wrongRate, wrongRateNote } from './display';
import type { AskModelStat, AskSummary, AskTotals } from './types';

const { Text } = Typography;

function cards(t: AskTotals) {
  const graded = progress(t);
  return [
    { title: '오답률', value: formatPercent(wrongRate(t)), note: wrongRateNote(t) },
    { title: '채점', value: graded.value, note: graded.note },
    {
      title: '질문',
      value: formatCount(t.questions),
      note: `직접 쓴 질문 ${formatCount(t.typed)} · 추천 질문 ${formatCount(t.suggestions)}`,
    },
    {
      title: '답 못 함 (오류)',
      value: formatCount(t.errors),
      note: `직접 쓴 질문 ${formatCount(t.typed)}개 중`,
    },
  ];
}

export function SummaryCards({ query }: { query: QueryLike<AskSummary> }) {
  return (
    <QueryState
      query={query}
      errorText="오답률을 불러오지 못했어요."
      skeleton={
        <Card>
          <Skeleton active paragraph={{ rows: 2 }} />
        </Card>
      }
    >
      {(s) => (
        <Row gutter={[16, 16]}>
          {cards(s.totals).map((c) => (
            <Col xs={12} lg={6} key={c.title}>
              <Card style={{ height: '100%' }}>
                <Statistic title={c.title} value={c.value} />
                <Text type="secondary" style={{ wordBreak: 'keep-all' }}>
                  {c.note}
                </Text>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </QueryState>
  );
}

/** 모델별 오답률. 숫자 카드와 같은 조회라, 실패하면 위쪽 카드 자리에서만 알린다. */
export function ModelCard({ query }: { query: QueryLike<AskSummary> }) {
  if (query.isError) return null;
  return (
    <Card title="모델별 오답률">
      <QueryState query={query} skeleton={<Skeleton active paragraph={{ rows: 2 }} />}>
        {(s) => (
          <>
            <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
              조회 기간과 상관없이 지금까지 채점한 것을 모두 세요. 질문이 90일 뒤 지워져도 여기에는
              남아요.
            </Text>
            <Table<AskModelStat>
              rowKey="model"
              pagination={false}
              dataSource={s.models}
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: '아직 채점한 질문이 없어요.' }}
              columns={[
                { title: '모델', dataIndex: 'model' },
                {
                  title: '오답률',
                  key: 'rate',
                  align: 'right',
                  render: (_, r) => formatPercent(wrongRate(r)),
                },
                { title: '맞음', dataIndex: 'correct', align: 'right', render: formatCount },
                { title: '틀림', dataIndex: 'wrong', align: 'right', render: formatCount },
                { title: '모르겠음', dataIndex: 'unsure', align: 'right', render: formatCount },
              ]}
            />
          </>
        )}
      </QueryState>
    </Card>
  );
}
