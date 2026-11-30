// 3단계(KAN-45) 화면. 서버 API(KAN-43)가 나오기 전까지 시안 확인용 예시 데이터로 그린다.
import {
  Alert,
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
import { useSearchParams } from 'react-router-dom';
import { TrendChart } from '../../shared/layout/charts';

const DAYS = ['11/24', '11/25', '11/26', '11/27', '11/28', '11/29', '11/30'];
const note = (
  <Alert
    type="info"
    showIcon
    message="3단계 화면 시안이에요. 수집 시작일 2026-12-xx(앱 2.0.1부터), 이전 버전 사용자는 집계되지 않아요."
  />
);
const grid = { display: 'grid', gap: 16 } as const;

function Share({ items }: { items: [string, number][] }) {
  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      {items.map(([name, v]) => (
        <div key={name}>
          <Typography.Text>{name}</Typography.Text>
          <Progress percent={v} size="small" />
        </div>
      ))}
    </Space>
  );
}

function StartTab() {
  const { token } = theme.useToken();
  const starts = [720, 690, 810, 760, 880, 1120, 940];
  const users = [240, 231, 262, 255, 290, 334, 312];
  return (
    <div style={grid}>
      {note}
      <Row gutter={[16, 16]}>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="앱 시작" value={5920} />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="하루 평균 사용자" value={287} />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="새 설치" value={143} />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="오늘 사용자" value={312} />
          </Card>
        </Col>
      </Row>
      <Row gutter={[16, 16]}>
        <Col xs={24} xl={16}>
          <Card title="날짜별 시작 · 사용자">
            <TrendChart
              data={DAYS.map((label, i) => ({ label, 시작: starts[i], 사용자: users[i] }))}
              series={[
                { key: '시작', name: '앱 시작', color: token.colorPrimary },
                { key: '사용자', name: '사용자 수', color: token.colorSuccess },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card title="앱 버전 · OS" style={{ height: '100%' }}>
            <Share
              items={[
                ['2.0.1', 64],
                ['2.0.2', 36],
                ['Android 14', 48],
                ['Android 13', 35],
                ['기타 OS', 17],
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

function ScreenTab() {
  return (
    <div style={grid}>
      {note}
      <Row gutter={[16, 16]}>
        <Col xs={24} xl={14}>
          <Card title="화면별 진입 순위">
            <Table
              rowKey="name"
              pagination={false}
              rowClassName={(_, i) => (i === 1 ? 'ant-table-row-selected' : '')}
              dataSource={[
                { name: '홈(오늘 경기)', views: 8410, users: 298 },
                { name: '경기 요약', views: 4122, users: 241 },
                { name: '기록', views: 2380, users: 160 },
                { name: '나의 직관', views: 1045, users: 88 },
                { name: '설정', views: 212, users: 61 },
              ]}
              columns={[
                { title: '화면', dataIndex: 'name' },
                {
                  title: '진입',
                  dataIndex: 'views',
                  align: 'right',
                  render: (v: number) => v.toLocaleString('ko-KR'),
                },
                { title: '사용자', dataIndex: 'users', align: 'right' },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} xl={10}>
          <Card title="경기 요약에 들어온 경로" style={{ height: '100%' }}>
            <Share
              items={[
                ['홈(오늘 경기)', 71],
                ['나의 직관', 18],
                ['일정', 11],
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

function ActionTab() {
  const { token } = theme.useToken();
  return (
    <div style={grid}>
      {note}
      <Row gutter={[16, 16]}>
        <Col xs={24} xl={10}>
          <Card title="액션별 횟수">
            <Table
              rowKey="name"
              pagination={false}
              dataSource={[
                { name: '하단 탭 선택', n: 12840 },
                { name: '경기 카드 선택', n: 4010 },
                { name: '경기 요약 탭 전환', n: 3302 },
                { name: '기록 카테고리 전환', n: 1950 },
                { name: '직관 체크', n: 412 },
                { name: 'MY팀 변경', n: 37 },
              ]}
              columns={[
                { title: '액션', dataIndex: 'name' },
                {
                  title: '횟수',
                  dataIndex: 'n',
                  align: 'right',
                  render: (v: number) => v.toLocaleString('ko-KR'),
                },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} xl={14}>
          <Card title="날짜별 추이" extra="상위 2개" style={{ height: '100%' }}>
            <TrendChart
              data={DAYS.map((label, i) => ({
                label,
                탭: [1650, 1580, 1820, 1700, 1930, 2310, 1850][i],
                카드: [520, 505, 560, 540, 610, 700, 575][i],
              }))}
              series={[
                { key: '탭', name: '하단 탭 선택', color: token.colorPrimary },
                { key: '카드', name: '경기 카드 선택', color: token.colorSuccess },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

function ErrorTab() {
  return (
    <div style={grid}>
      {note}
      <Row gutter={[16, 16]}>
        <Col xs={12} lg={8}>
          <Card>
            <Statistic title="오류" value={184} />
          </Card>
        </Col>
        <Col xs={12} lg={8}>
          <Card>
            <Statistic title="오류 난 사용자" value={52} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card>
            <Statistic title="가장 많은 유형" value="API_TIMEOUT" />
          </Card>
        </Col>
      </Row>
      <Card
        title="최근 오류"
        extra={
          <Typography.Link href="https://console.firebase.google.com/" target="_blank">
            Crashlytics 열기
          </Typography.Link>
        }
      >
        <Table
          rowKey="t"
          pagination={false}
          scroll={{ x: 'max-content' }}
          dataSource={[
            {
              t: '11/30 13:41',
              type: 'API_TIMEOUT',
              screen: '경기 요약',
              ver: '2.0.1 · Android 14',
              msg: 'GET /games/:id/summary 15초 초과',
            },
            {
              t: '11/30 11:02',
              type: 'UNHANDLED',
              screen: '기록',
              ver: '2.0.1 · Android 13',
              msg: 'RangeError: index out of range',
            },
            {
              t: '11/29 21:17',
              type: 'API_5XX',
              screen: '홈',
              ver: '2.0.1 · Android 14',
              msg: 'GET /games 502',
            },
          ]}
          columns={[
            { title: '시각', dataIndex: 't' },
            {
              title: '유형',
              dataIndex: 'type',
              render: (v: string) => <Tag color={v === 'UNHANDLED' ? 'error' : 'warning'}>{v}</Tag>,
            },
            { title: '화면', dataIndex: 'screen' },
            { title: '버전 · OS', dataIndex: 'ver' },
            { title: '내용', dataIndex: 'msg' },
          ]}
        />
      </Card>
    </div>
  );
}

export default function AppPage() {
  const [params, setParams] = useSearchParams();
  return (
    <Tabs
      activeKey={params.get('tab') ?? 'start'}
      onChange={(k) => setParams({ tab: k })}
      items={[
        { key: 'start', label: '사용자 시작', children: <StartTab /> },
        { key: 'screen', label: '페이지 진입', children: <ScreenTab /> },
        { key: 'action', label: '유저 액션', children: <ActionTab /> },
        { key: 'errors', label: '오류', children: <ErrorTab /> },
      ]}
    />
  );
}
