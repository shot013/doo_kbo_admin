// 2단계(KAN-42) 화면. 서버 API(KAN-41)가 나오기 전까지 시안 확인용 예시 데이터로 그린다.
import { Alert, Card, Col, Progress, Row, Statistic, Table, Typography, theme } from 'antd';
import { useState } from 'react';
import { TrendChart } from '../../shared/layout/charts';

interface QueryRow {
  id: number;
  sql: string;
  calls: number;
  avgMs: number;
  maxMs: number;
  share: number;
}

const ROWS: QueryRow[] = [
  {
    id: 1,
    sql: 'SELECT s.*, g.home_team, g.away_team FROM game_summaries s JOIN games g ON g.id = s.game_id WHERE s.game_id = $1',
    calls: 9804,
    avgMs: 48,
    maxMs: 1820,
    share: 38,
  },
  {
    id: 2,
    sql: 'SELECT * FROM games WHERE game_date = $1 ORDER BY start_time',
    calls: 18390,
    avgMs: 6,
    maxMs: 120,
    share: 21,
  },
  {
    id: 3,
    sql: 'SELECT * FROM player_stats WHERE season = $1 ORDER BY avg DESC LIMIT $2',
    calls: 7455,
    avgMs: 11,
    maxMs: 340,
    share: 14,
  },
  {
    id: 4,
    sql: 'INSERT INTO request_metrics (...) VALUES (...) ON CONFLICT DO UPDATE',
    calls: 10080,
    avgMs: 3,
    maxMs: 40,
    share: 6,
  },
  {
    id: 5,
    sql: 'INSERT INTO scrape_source_health (...) VALUES (...)',
    calls: 1264,
    avgMs: 2,
    maxMs: 15,
    share: 4,
  },
];
const DAYS = ['11/24', '11/25', '11/26', '11/27', '11/28', '11/29', '11/30'];

export default function DbPage() {
  const { token } = theme.useToken();
  const [sel, setSel] = useState<QueryRow>(ROWS[0]);
  return (
    <>
      <Alert type="info" showIcon message="2단계 화면 시안이에요. 숫자는 예시 값입니다." />
      <Row gutter={[16, 16]}>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="쿼리 종류" value={64} />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="전체 실행" value="1.92M" />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="평균 실행" value="3.1ms" />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic
              title="가장 느린 쿼리(최대)"
              value="1.8초"
              valueStyle={{ color: token.colorWarning }}
            />
          </Card>
        </Col>
      </Row>
      <Card title="쿼리별 현황" extra="10분 단위 수집 · 행을 누르면 아래에 SQL과 추이">
        <Table<QueryRow>
          rowKey="id"
          dataSource={ROWS}
          pagination={false}
          scroll={{ x: 'max-content' }}
          onRow={(r) => ({ onClick: () => setSel(r), style: { cursor: 'pointer' } })}
          rowClassName={(r) => (r.id === sel.id ? 'ant-table-row-selected' : '')}
          columns={[
            {
              title: '쿼리',
              dataIndex: 'sql',
              ellipsis: true,
              width: 420,
              render: (v: string) => <Typography.Text code>{v}</Typography.Text>,
            },
            {
              title: '호출',
              dataIndex: 'calls',
              align: 'right',
              render: (v: number) => v.toLocaleString('ko-KR'),
            },
            { title: '평균', dataIndex: 'avgMs', align: 'right', render: (v: number) => `${v}ms` },
            {
              title: '최대',
              dataIndex: 'maxMs',
              align: 'right',
              render: (v: number) => `${v.toLocaleString('ko-KR')}ms`,
            },
            {
              title: '전체 시간 비중',
              dataIndex: 'share',
              width: 180,
              render: (v: number) => (
                <Progress percent={v} size="small" status={v > 30 ? 'exception' : 'normal'} />
              ),
            },
          ]}
        />
      </Card>
      <Card title="선택한 쿼리">
        <Typography.Paragraph>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{sel.sql}</pre>
        </Typography.Paragraph>
        <TrendChart
          height={220}
          data={DAYS.map((label, i) => ({
            label,
            평균: Math.round(sel.avgMs * (0.7 + ((i * 37) % 10) / 15)),
          }))}
          series={[{ key: '평균', name: '평균 실행(ms)', color: token.colorWarning }]}
        />
      </Card>
    </>
  );
}
