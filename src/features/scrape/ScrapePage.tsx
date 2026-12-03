import { Card, Col, Row, Select, Statistic, Table, Tabs, Tag, theme } from 'antd';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  compareNullable,
  formatCount,
  formatKst,
  formatMs,
  formatPercent,
  successHealth,
} from '../../shared/format/format';
import { pivotByTime } from '../../shared/format/timeseries';
import { TrendChart } from '../../shared/layout/charts';
import { HealthTag } from '../../shared/layout/HealthTag';
import { QueryState } from '../../shared/layout/QueryState';
import { ScrapeStatusAlert } from '../../shared/scrapeStatus/ScrapeStatusAlert';
import { sourceLabel } from '../../shared/scrapeStatus/labels';
import { usePageReset } from '../../shared/layout/usePageReset';
import { usePeriod } from '../../shared/period/PeriodContext';
import { periodKey } from '../../shared/period/period';
import { failingSources, summarizeSources } from './summary';
import { useScrapeErrors, useScrapeSources, useScrapeTimeseries } from './api';
import { ScrapeStatusCard } from './ScrapeStatusCard';
import type { ScrapeError, ScrapeSource } from './types';

function SourcesTab() {
  const { period } = usePeriod();
  const q = useScrapeSources({ from: period.from, to: period.to });
  return (
    <QueryState query={q} isEmpty={(d) => d.items.length === 0}>
      {(d) => {
        const s = summarizeSources(d.items);
        return (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="실행 횟수" value={formatCount(s.runCount)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="성공률" value={formatPercent(s.successRate)} />
                  <HealthTag health={successHealth(s.successRate)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="평균 소요" value={formatMs(s.avgMs)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="수집 건수" value={formatCount(s.itemsScraped)} />
                </Card>
              </Col>
            </Row>
            <Card title={`소스 ${d.items.length}개 현황`}>
              <Table<ScrapeSource>
                rowKey="sourceName"
                dataSource={d.items}
                pagination={false}
                scroll={{ x: 'max-content' }}
                columns={[
                  { title: '소스', dataIndex: 'sourceName', render: sourceLabel },
                  { title: '호출', dataIndex: 'runCount', align: 'right', render: formatCount },
                  {
                    title: '성공률',
                    dataIndex: 'successRate',
                    align: 'right',
                    sorter: (a, b) => (a.successRate ?? 1) - (b.successRate ?? 1),
                    render: (v: number | null) => (
                      <HealthTag health={successHealth(v)} text={formatPercent(v)} />
                    ),
                  },
                  { title: '실패', dataIndex: 'failureCount', align: 'right', render: formatCount },
                  { title: '평균', dataIndex: 'avgMs', align: 'right', render: formatMs },
                  {
                    title: '최대',
                    dataIndex: 'maxMs',
                    align: 'right',
                    sorter: (a, b) => compareNullable(a.maxMs, b.maxMs),
                    render: formatMs,
                  },
                  {
                    title: '수집 건수',
                    dataIndex: 'itemsScraped',
                    align: 'right',
                    render: formatCount,
                  },
                  {
                    title: '마지막 실행',
                    dataIndex: 'lastRunAt',
                    render: (v: string | null) => formatKst(v),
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
  const [source, setSource] = useState<string | undefined>();
  const range = { from: period.from, to: period.to };
  const [page, setPage] = usePageReset(`${periodKey(period)}|${source ?? ''}`);
  const series = useScrapeTimeseries({ ...range, interval });
  const sources = useScrapeSources(range);
  const errors = useScrapeErrors({
    ...range,
    sourceName: source,
    page,
    limit: 20,
  });
  const palette = [
    token.colorError,
    token.colorWarning,
    token.colorPrimary,
    token['purple-6'],
    token['cyan-6'],
  ];

  return (
    <>
      <Card title="소스별 실패 횟수" extra="실패가 있는 소스만">
        <QueryState
          query={series}
          isEmpty={(s) => failingSources(s.items).length === 0}
          emptyText="이 기간에는 실패한 스크래핑이 없어요."
        >
          {(s) => {
            const failing = failingSources(s.items);
            return (
              <TrendChart
                data={pivotByTime(
                  s.items.filter((i) => failing.includes(i.sourceName)),
                  (i) => i.sourceName,
                  (i) => i.failureCount,
                  s.interval,
                  { range, keys: failing },
                )}
                series={failing.map((name, i) => ({
                  key: name,
                  name: sourceLabel(name),
                  color: palette[i % palette.length],
                }))}
              />
            );
          }}
        </QueryState>
      </Card>
      <Card
        title="최근 실패"
        extra={
          <Select
            id="scrape-source-filter"
            allowClear
            placeholder="모든 소스"
            style={{ width: 180 }}
            value={source}
            onChange={(v: string | undefined) => setSource(v)}
            options={(sources.data?.items ?? []).map((i) => ({
              value: i.sourceName,
              label: sourceLabel(i.sourceName),
            }))}
          />
        }
      >
        <QueryState query={errors}>
          {(e) => (
            <Table<ScrapeError>
              rowKey="id"
              dataSource={e.data}
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: '이 기간에는 실패가 없어요.' }}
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
                  dataIndex: 'scrapedAt',
                  width: 120,
                  render: (v: string) => formatKst(v),
                },
                { title: '소스', dataIndex: 'sourceName', width: 150, render: sourceLabel },
                {
                  title: 'HTTP',
                  dataIndex: 'httpStatusCode',
                  width: 80,
                  render: (v: number | null) => (
                    <Tag color={v && v >= 400 ? 'error' : 'warning'}>{v ?? '-'}</Tag>
                  ),
                },
                {
                  title: '오류 메시지',
                  dataIndex: 'errorMessage',
                  ellipsis: true,
                  render: (v: string | null) => v ?? '-',
                },
              ]}
            />
          )}
        </QueryState>
      </Card>
    </>
  );
}

export default function ScrapePage() {
  const [params, setParams] = useSearchParams();
  return (
    <Tabs
      activeKey={params.get('tab') ?? 'sources'}
      onChange={(k) => setParams({ tab: k })}
      items={[
        {
          key: 'sources',
          label: '모듈별 현황',
          children: (
            <div style={{ display: 'grid', gap: 16 }}>
              <ScrapeStatusAlert variant="scrape" />
              <ScrapeStatusCard />
              <SourcesTab />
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
