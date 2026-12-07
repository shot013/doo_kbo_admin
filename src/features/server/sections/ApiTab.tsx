import { Card, Col, Progress, Row, Space, Statistic, Typography, theme } from 'antd';
import { useState } from 'react';
import {
  errorRateHealth,
  formatCount,
  formatMs,
  formatPercent,
} from '../../../shared/format/format';
import { fillBuckets, timeLabel } from '../../../shared/format/timeseries';
import { TrendChart } from '../../../shared/layout/charts';
import { HealthTag } from '../../../shared/layout/HealthTag';
import { QueryState } from '../../../shared/layout/QueryState';
import { usePeriod } from '../../../shared/period/PeriodContext';
import { useEndpoints, useServerTimeseries } from '../api';
import type { ApiScope, EndpointStat } from '../types';
import { viaShare } from '../viaShare';
import { EndpointTable } from './EndpointTable';
import { SelectedRouteTag } from './SelectedRouteTag';

/** 서버 > API 호출 탭. 합계 카드, 시간대별 호출, 접속 경로, API별 현황 표. */
export function ApiTab({ scope }: { scope: ApiScope }) {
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
        const { cloudfrontPct: cfPct, directPct } = viaShare(d.totals);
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
                  title={
                    // 고른 줄 표시가 길면 제목 아래 줄로 내려가도록 extra 대신 제목 줄 안에 둔다.
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px 16px',
                        padding: selected ? '12px 0' : undefined,
                      }}
                    >
                      <span>시간대별 호출</span>
                      {selected ? (
                        <SelectedRouteTag row={selected} onClose={() => setSelected(null)} />
                      ) : (
                        <span style={{ fontWeight: 400, fontSize: 14 }}>
                          {scope === 'app' ? '앱 API 전체' : '모든 요청'}
                        </span>
                      )}
                    </div>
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
                          value={directPct ?? '-'}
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
            <EndpointTable
              items={d.items}
              scope={scope}
              selected={selected}
              onSelect={setSelected}
            />
          </>
        );
      }}
    </QueryState>
  );
}
