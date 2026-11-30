import {
  Card,
  Col,
  Progress,
  Row,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Typography,
  theme,
} from 'antd';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type {
  EndpointStat,
  EndpointsResponse,
  Paginated,
  ServerError,
  ServerTimeseries,
  StatusCodes,
} from '../../shared/api/types';
import { useApi } from '../../shared/api/useApi';
import {
  errorRateHealth,
  formatCount,
  formatKst,
  formatMs,
  formatPercent,
} from '../../shared/format/format';
import { pivotByTime, timeLabel } from '../../shared/format/timeseries';
import { TrendChart } from '../../shared/layout/charts';
import { HealthTag } from '../../shared/layout/HealthTag';
import { QueryState } from '../../shared/layout/QueryState';
import { usePeriod } from '../../shared/period/PeriodContext';
import { statusGroup } from './statusGroup';

function ApiTab() {
  const { period, interval } = usePeriod();
  const { token } = theme.useToken();
  const [selected, setSelected] = useState<EndpointStat | null>(null);
  const range = { from: period.from, to: period.to };
  const endpoints = useApi<EndpointsResponse>('/admin/server/endpoints', range);
  const series = useApi<ServerTimeseries>('/admin/server/timeseries', {
    ...range,
    interval,
    method: selected?.method,
    route: selected?.route,
  });

  return (
    <QueryState query={endpoints} isEmpty={(d) => d.items.length === 0}>
      {(d) => {
        const viaTotal = d.totals.directCount + d.totals.cloudfrontCount || 1;
        const cfPct = Math.round((d.totals.cloudfrontCount / viaTotal) * 100);
        return (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="전체 호출" value={formatCount(d.totals.requestCount)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="평균 응답" value={formatMs(d.totals.avgMs)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="상위 5% 응답" value={formatMs(d.totals.p95Ms)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="오류율(5xx)" value={formatPercent(d.totals.errorRate, 2)} />
                  <HealthTag health={errorRateHealth(d.totals.errorRate)} />
                </Card>
              </Col>
            </Row>
            <Row gutter={[16, 16]}>
              <Col xs={24} xl={16}>
                <Card
                  title="시간대별 호출"
                  extra={
                    selected ? (
                      <Tag closable onClose={() => setSelected(null)}>
                        {selected.method} {selected.route}
                      </Tag>
                    ) : (
                      '전체 API'
                    )
                  }
                >
                  <QueryState query={series} isEmpty={(s) => s.items.length === 0}>
                    {(s) => (
                      <TrendChart
                        data={s.items.map((i) => ({
                          label: timeLabel(i.time, s.interval),
                          호출: i.requestCount,
                          오류: i.serverErrorCount,
                        }))}
                        series={[
                          { key: '호출', name: '호출', color: token.colorPrimary },
                          { key: '오류', name: '5xx 오류', color: token.colorError },
                        ]}
                      />
                    )}
                  </QueryState>
                </Card>
              </Col>
              <Col xs={24} xl={8}>
                <Card title="접속 경로" style={{ height: '100%' }}>
                  <Space direction="vertical" style={{ width: '100%' }} size="large">
                    <Progress
                      percent={100}
                      success={{ percent: cfPct, strokeColor: token.colorPrimary }}
                      strokeColor={token.colorTextQuaternary}
                      showInfo={false}
                    />
                    <Row>
                      <Col span={12}>
                        <Statistic title="직접 접속" value={100 - cfPct} suffix="%" />
                      </Col>
                      <Col span={12}>
                        <Statistic
                          title="CloudFront"
                          value={cfPct}
                          suffix="%"
                          valueStyle={{ color: token.colorPrimary }}
                        />
                      </Col>
                    </Row>
                    <Typography.Text type="secondary">
                      직접 접속은 구버전 앱이에요. 거의 0이 되면 3651 포트 잠금을 검토합니다.
                    </Typography.Text>
                  </Space>
                </Card>
              </Col>
            </Row>
            <Card title="API별 현황" extra="행을 누르면 위 추이가 바뀌어요">
              <Table<EndpointStat>
                rowKey={(r) => `${r.method} ${r.route}`}
                dataSource={d.items}
                pagination={false}
                scroll={{ x: 'max-content' }}
                onRow={(r) => ({ onClick: () => setSelected(r), style: { cursor: 'pointer' } })}
                rowClassName={(r) =>
                  selected && r.route === selected.route && r.method === selected.method
                    ? 'ant-table-row-selected'
                    : ''
                }
                columns={[
                  {
                    title: 'API',
                    render: (_, r) => (
                      <Space>
                        <Tag color={r.method === 'GET' ? 'blue' : 'purple'}>{r.method}</Tag>
                        <Typography.Text code>{r.route}</Typography.Text>
                      </Space>
                    ),
                  },
                  {
                    title: '호출',
                    dataIndex: 'requestCount',
                    align: 'right',
                    sorter: (a, b) => a.requestCount - b.requestCount,
                    render: formatCount,
                  },
                  {
                    title: '평균',
                    dataIndex: 'avgMs',
                    align: 'right',
                    sorter: (a, b) => a.avgMs - b.avgMs,
                    render: formatMs,
                  },
                  {
                    title: '상위 5%',
                    dataIndex: 'p95Ms',
                    align: 'right',
                    sorter: (a, b) => a.p95Ms - b.p95Ms,
                    render: formatMs,
                  },
                  { title: '최대', dataIndex: 'maxMs', align: 'right', render: formatMs },
                  {
                    title: '4xx',
                    dataIndex: 'clientErrorCount',
                    align: 'right',
                    render: formatCount,
                  },
                  {
                    title: '오류율(5xx)',
                    dataIndex: 'errorRate',
                    align: 'right',
                    sorter: (a, b) => a.errorRate - b.errorRate,
                    render: (v: number) => (
                      <HealthTag health={errorRateHealth(v)} text={formatPercent(v, 2)} />
                    ),
                  },
                ]}
              />
            </Card>
          </>
        );
      }}
    </QueryState>
  );
}

function ErrorTab() {
  const { period, interval } = usePeriod();
  const { token } = theme.useToken();
  const [page, setPage] = useState(1);
  const range = { from: period.from, to: period.to };
  const codes = useApi<StatusCodes>('/admin/server/status-codes', { ...range, interval });
  const errors = useApi<Paginated<ServerError>>('/admin/server/errors', {
    ...range,
    page,
    limit: 20,
  });

  return (
    <>
      <Card title="상태 코드별 횟수">
        <QueryState query={codes} isEmpty={(c) => c.items.length === 0}>
          {(c) => (
            <TrendChart
              data={pivotByTime(
                c.items.filter((i) => i.statusCode >= 400),
                (i) => statusGroup(i.statusCode),
                (i) => i.count,
                c.interval,
              )}
              series={[
                { key: '4xx', name: '4xx', color: token.colorWarning },
                { key: '5xx', name: '5xx', color: token.colorError },
              ]}
            />
          )}
        </QueryState>
      </Card>
      <Card title="최근 5xx 오류" extra="30일 보관">
        <QueryState query={errors}>
          {(e) => (
            <Table<ServerError>
              rowKey="id"
              dataSource={e.data}
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: '이 기간에는 5xx 오류가 없어요.' }}
              pagination={{
                current: e.page,
                pageSize: e.limit,
                total: e.total,
                onChange: setPage,
                showSizeChanger: false,
              }}
              columns={[
                {
                  title: '시각',
                  dataIndex: 'occurredAt',
                  width: 150,
                  render: (v: string) => formatKst(v, 'MM/DD HH:mm:ss'),
                },
                {
                  title: '상태',
                  dataIndex: 'statusCode',
                  width: 80,
                  render: (v: number) => <Tag color="error">{v}</Tag>,
                },
                {
                  title: '경로',
                  render: (_, r) => (
                    <Typography.Text code>
                      {r.method} {r.path}
                    </Typography.Text>
                  ),
                },
                { title: '메시지', dataIndex: 'message', ellipsis: true },
                {
                  title: '접속',
                  dataIndex: 'via',
                  width: 110,
                  render: (v: ServerError['via']) => (v === 'cloudfront' ? 'CloudFront' : '직접'),
                },
              ]}
            />
          )}
        </QueryState>
      </Card>
    </>
  );
}

export default function ServerPage() {
  const [params, setParams] = useSearchParams();
  return (
    <Tabs
      activeKey={params.get('tab') ?? 'api'}
      onChange={(k) => setParams({ tab: k })}
      items={[
        {
          key: 'api',
          label: 'API 호출',
          children: (
            <div style={{ display: 'grid', gap: 16 }}>
              <ApiTab />
            </div>
          ),
        },
        {
          key: 'errors',
          label: '오류',
          children: (
            <div style={{ display: 'grid', gap: 16 }}>
              <ErrorTab />
            </div>
          ),
        },
      ]}
    />
  );
}
