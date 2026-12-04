import {
  Alert,
  Card,
  Col,
  Progress,
  Row,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  theme,
} from 'antd';
import { useState } from 'react';
import { formatCount, formatMs } from '../../shared/format/format';
import { queryFeature, queryFeatureLabel } from '../../shared/format/sql';
import { fillBuckets, timeLabel } from '../../shared/format/timeseries';
import { TrendChart } from '../../shared/layout/charts';
import { QueryState } from '../../shared/layout/QueryState';
import { usePeriod } from '../../shared/period/PeriodContext';
import { useDbQueries, useDbTimeseries } from './api';
import { isHeavyShare, sharePercent } from './share';
import type { DbSortBy, QueryStat } from './types';

const SORT_OPTIONS: { label: string; value: DbSortBy }[] = [
  { label: '전체 시간', value: 'totalMs' },
  { label: '호출', value: 'calls' },
  { label: '평균', value: 'avgMs' },
  { label: '최대', value: 'maxMs' },
];

function SelectedQuery({ query }: { query: QueryStat }) {
  const { period, interval } = usePeriod();
  const { token } = theme.useToken();
  const series = useDbTimeseries({
    from: period.from,
    to: period.to,
    interval,
    queryId: query.queryId,
  });
  return (
    <Card title={`선택한 쿼리 · ${queryFeatureLabel(query.query)}`}>
      <Typography.Paragraph>
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', maxHeight: 240, overflow: 'auto' }}>
          {query.query}
        </pre>
      </Typography.Paragraph>
      <QueryState query={series} isEmpty={(s) => s.items.length === 0}>
        {(s) => (
          <TrendChart
            height={220}
            // 실행이 없던 구간은 평균이 없으므로 0이 아니라 빈 칸으로 두어 선을 끊는다.
            data={fillBuckets(s.items, period, s.interval, (time) => ({
              time,
              calls: 0,
              avgMs: null,
              maxMs: null,
              totalMs: 0,
            })).map((i) => ({
              label: timeLabel(i.time, s.interval),
              평균: i.avgMs,
            }))}
            allowDecimals
            series={[{ key: '평균', name: '평균 실행(ms)', color: token.colorWarning }]}
            yFormatter={(v) => formatMs(v)}
          />
        )}
      </QueryState>
    </Card>
  );
}

export default function DbPage() {
  const { period } = usePeriod();
  const { token } = theme.useToken();
  const [sortBy, setSortBy] = useState<DbSortBy>('totalMs');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const queries = useDbQueries({ from: period.from, to: period.to, sortBy, limit: 20 });

  if (queries.data && !queries.data.enabled)
    return (
      <Alert
        type="info"
        showIcon
        message="DB 지표는 수집 준비 중이에요."
        description="운영 DB에서 쿼리 통계 수집이 켜지면 매시 정각부터 숫자가 쌓여요."
      />
    );

  return (
    <QueryState query={queries}>
      {(d) => {
        const selected: QueryStat | undefined =
          d.items.find((i) => i.queryId === selectedId) ?? d.items[0];
        return (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="쿼리 종류" value={formatCount(d.totals.queryCount)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="전체 실행" value={formatCount(d.totals.calls)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="평균 실행" value={formatMs(d.totals.avgMs)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic
                    title="가장 느린 쿼리(최대)"
                    value={formatMs(d.totals.maxMs)}
                    valueStyle={{ color: token.colorWarning }}
                  />
                </Card>
              </Col>
            </Row>
            <Card
              title="쿼리별 현황"
              extra={
                <Space wrap>
                  <Typography.Text type="secondary">
                    1시간 단위 · 마지막 정각까지 · 행을 누르면 아래에 SQL과 추이
                  </Typography.Text>
                  <Segmented<DbSortBy>
                    size="small"
                    options={SORT_OPTIONS}
                    value={sortBy}
                    onChange={setSortBy}
                  />
                </Space>
              }
            >
              <Table<QueryStat>
                rowKey="queryId"
                dataSource={d.items}
                locale={{ emptyText: '이 기간에는 실행된 쿼리가 없어요.' }}
                pagination={false}
                scroll={{ x: 'max-content' }}
                onRow={(r) => ({
                  onClick: () => setSelectedId(r.queryId),
                  style: { cursor: 'pointer' },
                })}
                rowClassName={(r) =>
                  r.queryId === selected?.queryId ? 'ant-table-row-selected' : ''
                }
                columns={[
                  {
                    title: '기능',
                    key: 'feature',
                    width: 160,
                    render: (_: unknown, r: QueryStat) => (
                      // 목록에 없는 테이블은 이름을 채워 넣어야 한다는 뜻으로 경고 색을 쓴다.
                      <Tag
                        color={queryFeature(r.query).known ? undefined : 'warning'}
                        style={{ marginInlineEnd: 0 }}
                      >
                        {queryFeatureLabel(r.query)}
                      </Tag>
                    ),
                  },
                  {
                    title: '쿼리',
                    dataIndex: 'query',
                    ellipsis: true,
                    width: 420,
                    // 정규화 SQL은 최대 10,000자라 셀 너비를 직접 묶는다. 전문은 아래 "선택한 쿼리"에서 본다.
                    render: (v: string) => (
                      <Typography.Text code ellipsis style={{ maxWidth: 420 }}>
                        {v}
                      </Typography.Text>
                    ),
                  },
                  {
                    title: '호출',
                    dataIndex: 'calls',
                    align: 'right',
                    render: (v: number) => formatCount(v),
                  },
                  {
                    title: '평균',
                    dataIndex: 'avgMs',
                    align: 'right',
                    render: (v: number | null) => formatMs(v),
                  },
                  {
                    title: '최대',
                    dataIndex: 'maxMs',
                    align: 'right',
                    render: (v: number | null) => formatMs(v),
                  },
                  {
                    title: '전체 시간 비중',
                    dataIndex: 'share',
                    width: 180,
                    render: (v: number | null) => (
                      <Progress
                        percent={sharePercent(v)}
                        size="small"
                        status={isHeavyShare(v) ? 'exception' : 'normal'}
                        // exception 상태는 기본으로 숫자 대신 ✕를 그려서, 가장 무거운 쿼리의 비중이 안 보인다.
                        format={(p) => `${p}%`}
                      />
                    ),
                  },
                ]}
              />
            </Card>
            {selected && <SelectedQuery query={selected} />}
          </>
        );
      }}
    </QueryState>
  );
}
