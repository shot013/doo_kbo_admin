import {
  Card,
  Col,
  Progress,
  Row,
  Segmented,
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
import {
  compareNullable,
  errorRateHealth,
  formatCount,
  formatKst,
  formatMs,
  formatPercent,
} from '../../shared/format/format';
import { fillBuckets, pivotByTime, timeLabel } from '../../shared/format/timeseries';
import { TrendChart } from '../../shared/layout/charts';
import { HealthTag } from '../../shared/layout/HealthTag';
import { QueryState } from '../../shared/layout/QueryState';
import { pickTab } from '../../shared/layout/tabs';
import { usePageReset } from '../../shared/layout/usePageReset';
import { usePeriod } from '../../shared/period/PeriodContext';
import { periodKey } from '../../shared/period/period';
import { categoryTag, parseScope, routeLabel } from './scope';
import { errorStatusRows, statusGroup } from './statusGroup';
import { useEndpoints, useServerErrors, useServerTimeseries, useStatusCodes } from './api';
import type { ApiCategory, ApiScope, EndpointStat, ServerError } from './types';

function CategoryTag({ category }: { category: ApiCategory }) {
  const { text, color } = categoryTag(category);
  return <Tag color={color}>{text}</Tag>;
}

function ApiTab({ scope }: { scope: ApiScope }) {
  const { period, interval } = usePeriod();
  const { token } = theme.useToken();
  const [selected, setSelected] = useState<EndpointStat | null>(null);
  const range = { from: period.from, to: period.to, scope };
  const endpoints = useEndpoints(range);
  const series = useServerTimeseries({
    ...range,
    interval,
    method: selected?.method,
    route: selected?.route,
  });

  return (
    <QueryState query={endpoints}>
      {(d) => {
        const viaTotal = d.totals.directCount + d.totals.cloudfrontCount;
        // 호출이 0건이면 비율이 없으므로 0%/100%가 아니라 "-"로 보인다.
        const cfPct = viaTotal ? Math.round((d.totals.cloudfrontCount / viaTotal) * 100) : null;
        return (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic
                    title={scope === 'app' ? '앱 API 호출' : '전체 호출'}
                    value={formatCount(d.totals.requestCount)}
                  />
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
                        {selected.method} {routeLabel(selected.route)}
                      </Tag>
                    ) : scope === 'app' ? (
                      '앱 API 전체'
                    ) : (
                      '모든 요청'
                    )
                  }
                >
                  <QueryState query={series}>
                    {(s) => (
                      <TrendChart
                        data={fillBuckets(s.items, range, s.interval, (time) => ({
                          time,
                          requestCount: 0,
                          serverErrorCount: 0,
                          avgMs: 0,
                          p95Ms: 0,
                        })).map((i) => ({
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
                      percent={cfPct === null ? 0 : 100}
                      success={{ percent: cfPct ?? 0, strokeColor: token.colorPrimary }}
                      strokeColor={token.colorTextQuaternary}
                      showInfo={false}
                    />
                    <Row>
                      <Col span={12}>
                        <Statistic
                          title="직접 접속"
                          value={cfPct === null ? '-' : 100 - cfPct}
                          suffix={cfPct === null ? undefined : '%'}
                        />
                      </Col>
                      <Col span={12}>
                        <Statistic
                          title="CloudFront"
                          value={cfPct ?? '-'}
                          suffix={cfPct === null ? undefined : '%'}
                          valueStyle={{ color: token.colorPrimary }}
                        />
                      </Col>
                    </Row>
                    <Typography.Text type="secondary">
                      직접 접속은 구버전 앱이에요. 거의 0이 되면 3651 포트 잠금을 검토해요.
                    </Typography.Text>
                  </Space>
                </Card>
              </Col>
            </Row>
            <Card title="API별 현황" extra="행을 누르면 위 추이가 바뀌어요">
              <Table<EndpointStat>
                rowKey={(r) => `${r.method} ${r.route}`}
                dataSource={d.items}
                locale={{ emptyText: '이 기간에는 호출이 없어요.' }}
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
                        <Typography.Text code>{routeLabel(r.route)}</Typography.Text>
                      </Space>
                    ),
                  },
                  ...(scope === 'all'
                    ? [
                        {
                          title: '분류',
                          dataIndex: 'category',
                          render: (v: ApiCategory) => <CategoryTag category={v} />,
                        },
                      ]
                    : []),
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
                    sorter: (a, b) => compareNullable(a.avgMs, b.avgMs),
                    render: formatMs,
                  },
                  {
                    title: '상위 5%',
                    dataIndex: 'p95Ms',
                    align: 'right',
                    sorter: (a, b) => compareNullable(a.p95Ms, b.p95Ms),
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
                    sorter: (a, b) => compareNullable(a.errorRate, b.errorRate),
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

function ErrorTab({ scope }: { scope: ApiScope }) {
  const { period, interval } = usePeriod();
  const { token } = theme.useToken();
  const range = { from: period.from, to: period.to, scope };
  const [page, setPage] = usePageReset(`${periodKey(period)}|${scope}`);
  const codes = useStatusCodes({ ...range, interval });
  const errors = useServerErrors({
    ...range,
    page,
    limit: 20,
  });

  return (
    <>
      <Card title="상태 코드별 횟수">
        <QueryState
          query={codes}
          isEmpty={(c) => errorStatusRows(c.items).length === 0}
          emptyText="이 기간에는 4xx·5xx 응답이 없어요."
        >
          {(c) => (
            <TrendChart
              data={pivotByTime(
                errorStatusRows(c.items),
                (i) => statusGroup(i.statusCode),
                (i) => i.count,
                c.interval,
                { range, keys: ['4xx', '5xx'] },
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
                {
                  title: '메시지',
                  dataIndex: 'message',
                  ellipsis: true,
                  render: (v: string | null) => v ?? '-',
                },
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
  const tab = pickTab(params.get('tab'), ['api', 'errors']);
  const scope = parseScope(params.get('scope'));
  const update = (next: { tab?: string; scope?: ApiScope }) =>
    setParams({ tab: next.tab ?? tab, scope: next.scope ?? scope });

  return (
    <Tabs
      activeKey={tab}
      onChange={(k) => update({ tab: k })}
      tabBarExtraContent={
        <Space wrap>
          <Typography.Text type="secondary">
            {scope === 'app'
              ? '관리자·지표 수집·운영·없는 주소 요청은 빼고 보여요'
              : '모든 요청을 보여요'}
          </Typography.Text>
          <Segmented<ApiScope>
            value={scope}
            onChange={(v) => update({ scope: v })}
            options={[
              { label: '앱 API', value: 'app' },
              { label: '전체', value: 'all' },
            ]}
          />
        </Space>
      }
      items={[
        {
          key: 'api',
          label: 'API 호출',
          children: (
            <div style={{ display: 'grid', gap: 16 }}>
              <ApiTab key={scope} scope={scope} />
            </div>
          ),
        },
        {
          key: 'errors',
          label: '오류',
          children: (
            <div style={{ display: 'grid', gap: 16 }}>
              <ErrorTab key={scope} scope={scope} />
            </div>
          ),
        },
      ]}
    />
  );
}
