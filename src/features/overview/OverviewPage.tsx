import { Card, Col, Row, Statistic, Table, Tag } from 'antd';
import {
  errorRateHealth,
  formatCount,
  formatKst,
  formatMs,
  formatPercent,
  successHealth,
} from '../../shared/format/format';
import { queryLabel } from '../../shared/format/sql';
import { HealthTag } from '../../shared/layout/HealthTag';
import { QueryState } from '../../shared/layout/QueryState';
import { ScrapeStatusAlert } from '../../shared/scrapeStatus/ScrapeStatusAlert';
import { sourceLabel } from '../../shared/scrapeStatus/labels';
import { STAGE_ENABLED } from '../../shared/layout/stages';
import { usePeriod } from '../../shared/period/PeriodContext';
import { useOverview } from './api';
import { dayOverDay } from './dayOverDay';
import type { RecentError } from './types';

const SOURCE_TAG = {
  server: { color: 'red', text: '서버' },
  scrape: { color: 'orange', text: '스크래핑' },
  app: { color: 'blue', text: '앱' },
};

function DayOverDayTag({ rate }: { rate: number | null }) {
  if (rate === null) return <Tag>어제 데이터 없음</Tag>;
  const pct = Math.round(rate * 100);
  return (
    <Tag color={pct >= 0 ? 'success' : 'warning'}>
      어제보다 {pct >= 0 ? '+' : ''}
      {pct}%
    </Tag>
  );
}

export default function OverviewPage() {
  const { period } = usePeriod();
  const q = useOverview({ from: period.from, to: period.to });

  return (
    <>
      <ScrapeStatusAlert variant="overview" />
      <QueryState query={q}>
        {(d) => (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic
                    title="앱 API 요청 수"
                    value={d.server.requestCount}
                    formatter={(v) => formatCount(Number(v))}
                  />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic
                    title="앱 API 오류율(5xx)"
                    value={formatPercent(d.server.errorRate, 2)}
                  />
                  <HealthTag health={errorRateHealth(d.server.errorRate)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="스크래핑 성공률" value={formatPercent(d.scrape.successRate)} />
                  <HealthTag health={successHealth(d.scrape.successRate)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic
                    title="평균 / 상위 5% 응답"
                    value={`${formatMs(d.server.avgMs)} / ${formatMs(d.server.p95Ms)}`}
                  />
                </Card>
              </Col>
              {STAGE_ENABLED.db && d.db && (
                <Col xs={12} lg={6}>
                  <Card>
                    <Statistic
                      title="가장 느린 쿼리(최대)"
                      value={formatMs(d.db.slowestQuery?.maxMs)}
                    />
                    {d.db.slowestQuery && (
                      <Tag color="warning">{queryLabel(d.db.slowestQuery.query)}</Tag>
                    )}
                  </Card>
                </Col>
              )}
              {STAGE_ENABLED.app && d.app && (
                <Col xs={12} lg={6}>
                  <Card>
                    <Statistic title="오늘 사용자 수" value={formatCount(d.app.todayUserCount)} />
                    <DayOverDayTag
                      rate={dayOverDay(d.app.todayUserCount, d.app.yesterdayUserCount)}
                    />
                  </Card>
                </Col>
              )}
              {STAGE_ENABLED.app && d.app && (
                <Col xs={12} lg={6}>
                  <Card>
                    <Statistic title="앱 오류" value={formatCount(d.app.errorCount)} />
                  </Card>
                </Col>
              )}
            </Row>
            <Card
              title="최근 오류"
              extra={STAGE_ENABLED.app ? '서버 · 스크래핑 · 앱' : '서버 · 스크래핑'}
            >
              <Table
                size="middle"
                rowKey={(r) => `${r.source}-${r.occurredAt}`}
                pagination={false}
                dataSource={d.recentErrors}
                locale={{ emptyText: '이 기간에는 오류가 없어요.' }}
                scroll={{ x: 'max-content' }}
                columns={[
                  {
                    title: '시각',
                    dataIndex: 'occurredAt',
                    width: 120,
                    render: (v: string) => formatKst(v),
                  },
                  {
                    title: '영역',
                    dataIndex: 'source',
                    width: 100,
                    render: (v: RecentError['source']) => (
                      <Tag color={SOURCE_TAG[v].color}>{SOURCE_TAG[v].text}</Tag>
                    ),
                  },
                  {
                    title: '대상',
                    key: 'title',
                    render: (_, r: RecentError) =>
                      r.source === 'scrape' ? sourceLabel(r.title) : r.title,
                  },
                  { title: '내용', dataIndex: 'message', ellipsis: true },
                ]}
              />
            </Card>
          </>
        )}
      </QueryState>
    </>
  );
}
