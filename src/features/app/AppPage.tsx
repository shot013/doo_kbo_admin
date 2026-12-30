// 3단계(KAN-45) 앱 지표 화면. 서버 명세는 지라 KAN-43 댓글 "앱 지표 API 명세 v1".
// 사용자 목록·사용자 열·사용자 기록 창은 KAN-135(명세 KAN-134 댓글). AI 질문 탭은 ask/ (KAN-188).
import {
  Alert,
  Card,
  Col,
  Progress,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
  Typography,
  theme,
} from 'antd';
import type { ColumnType } from 'antd/es/table';
import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatCount, formatKst } from '../../shared/format/format';
import { fillBuckets, pivotByTime, timeLabel } from '../../shared/format/timeseries';
import { TrendChart } from '../../shared/layout/charts';
import { QueryState } from '../../shared/layout/QueryState';
import { STAGE_ENABLED } from '../../shared/layout/stages';
import { pickTab, withTab } from '../../shared/layout/tabs';
import { usePageReset } from '../../shared/layout/usePageReset';
import { usePeriod } from '../../shared/period/PeriodContext';
import { periodKey } from '../../shared/period/period';
import {
  useActionTimeseries,
  useAppActions,
  useAppErrorSummary,
  useAppErrors,
  useAppMeta,
  useAppScreens,
  useAppStarts,
  useScreenReferrers,
} from './api';
import {
  actionLabel,
  errorLabel,
  errorScreenLabel,
  errorTypeColor,
  osLabel,
  platformLabel,
  screenLabel,
  toShares,
  totalCount,
  type ShareItem,
} from './display';
import { AskTab } from './ask/AskTab';
import type { OpenedHistory } from './history';
import { InstallHistoryDrawer } from './InstallHistoryDrawer';
import { InstallListCard, UserLink } from './InstallListCard';
import type { ActionStat, AppError, AppFilter, ScreenStat } from './types';

// 칸 너비를 화면에 맞춰, 좁은 화면에서 표가 페이지 전체를 옆으로 밀지 않고 카드 안에서만 넘어가게 한다.
const grid = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0, 1fr)' } as const;
const NO_ACTION_KEY = '__none';
const CRASHLYTICS_URL = 'https://console.firebase.google.com/project/jikgwan-86f88/crashlytics';

/** 화면마다 기간과 앱 버전·플랫폼 필터를 합친 조회 조건. */
function useAppQuery(filter: AppFilter) {
  const { period, interval } = usePeriod();
  return { range: { from: period.from, to: period.to, ...filter }, interval };
}

function Share({ items, emptyText }: { items: ShareItem[]; emptyText: string }) {
  if (items.length === 0)
    return (
      <Typography.Text type="secondary" style={{ display: 'block' }}>
        {emptyText}
      </Typography.Text>
    );
  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      {items.map((it) => (
        <div key={it.label}>
          <Typography.Text>{it.label}</Typography.Text>
          <Progress percent={it.percent} size="small" status="normal" format={(p) => `${p}%`} />
        </div>
      ))}
    </Space>
  );
}

/** 오류 탭에서 누른 오류. 누른 때의 쪽·기간·필터(key)가 바뀌면 표시를 푼다. */
interface PickedError {
  id: number;
  key: string;
}

function StartTab({ filter, onOpen }: { filter: AppFilter; onOpen: (installId: string) => void }) {
  const { token } = theme.useToken();
  const { range, interval } = useAppQuery(filter);
  const q = useAppStarts({ ...range, interval });
  return (
    <>
      <QueryState query={q}>
        {(d) => (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="앱 시작" value={formatCount(d.totals.startCount)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic
                    title="하루 평균 사용자"
                    value={formatCount(d.totals.avgDailyUserCount)}
                  />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="새 설치" value={formatCount(d.totals.newInstallCount)} />
                </Card>
              </Col>
              <Col xs={12} lg={6}>
                <Card>
                  <Statistic title="기간 사용자" value={formatCount(d.totals.userCount)} />
                </Card>
              </Col>
            </Row>
            <Row gutter={[16, 16]}>
              <Col xs={24} xl={16}>
                <Card
                  title={d.interval === 'hour' ? '시간대별 시작 · 사용자' : '날짜별 시작 · 사용자'}
                >
                  <TrendChart
                    data={fillBuckets(d.items, range, d.interval, (time) => ({
                      time,
                      startCount: 0,
                      userCount: 0,
                      newInstallCount: 0,
                    })).map((i) => ({
                      label: timeLabel(i.time, d.interval),
                      시작: i.startCount,
                      사용자: i.userCount,
                    }))}
                    series={[
                      { key: '시작', name: '앱 시작', color: token.colorPrimary },
                      { key: '사용자', name: '사용자 수', color: token.colorSuccess },
                    ]}
                  />
                </Card>
              </Col>
              <Col xs={24} xl={8}>
                <Card title="앱 버전 · OS" style={{ height: '100%' }}>
                  <Typography.Text strong>앱 버전</Typography.Text>
                  <Share
                    emptyText="이 기간에는 사용자가 없어요."
                    items={toShares(
                      d.versions,
                      (v) => v.appVersion,
                      (v) => v.userCount,
                      3,
                    )}
                  />
                  <Typography.Text strong style={{ display: 'block', marginTop: 16 }}>
                    OS
                  </Typography.Text>
                  <Share
                    emptyText="이 기간에는 사용자가 없어요."
                    items={toShares(
                      d.osVersions,
                      (o) => osLabel(o.platform, o.osVersion),
                      (o) => o.userCount,
                      2,
                    )}
                  />
                </Card>
              </Col>
            </Row>
          </>
        )}
      </QueryState>
      {STAGE_ENABLED.installHistory && <InstallListCard filter={filter} onOpen={onOpen} />}
    </>
  );
}

function ScreenTab({ filter }: { filter: AppFilter }) {
  const { range } = useAppQuery(filter);
  const [picked, setPicked] = useState<string | null>(null);
  const screens = useAppScreens(range);
  const selected: string | undefined = picked ?? screens.data?.items[0]?.name;
  const referrers = useScreenReferrers({ ...range, name: selected });
  return (
    <QueryState query={screens}>
      {(d) => (
        <Row gutter={[16, 16]}>
          <Col xs={24} xl={14}>
            <Card
              title={`화면별 진입 순위 · 전체 ${formatCount(totalCount(d.items, (i) => i.viewCount))}회`}
              extra="행을 누르면 들어온 경로가 바뀌어요"
            >
              <Table<ScreenStat>
                rowKey="name"
                pagination={false}
                dataSource={d.items}
                locale={{ emptyText: '이 기간에는 화면 진입이 없어요.' }}
                onRow={(r) => ({ onClick: () => setPicked(r.name), style: { cursor: 'pointer' } })}
                rowClassName={(r) => (r.name === selected ? 'ant-table-row-selected' : '')}
                columns={[
                  { title: '화면', dataIndex: 'name', render: (v: string) => screenLabel(v) },
                  { title: '진입', dataIndex: 'viewCount', align: 'right', render: formatCount },
                ]}
              />
            </Card>
          </Col>
          <Col xs={24} xl={10}>
            <Card
              title={selected ? `${screenLabel(selected)}에 들어온 경로` : '들어온 경로'}
              style={{ height: '100%' }}
            >
              {selected === undefined ? (
                <Typography.Text type="secondary">이 기간에는 화면 진입이 없어요.</Typography.Text>
              ) : (
                <QueryState query={referrers}>
                  {(r) => (
                    <Share
                      emptyText="들어온 경로 기록이 없어요."
                      items={toShares(
                        r.items,
                        (i) => screenLabel(i.previousRoute),
                        (i) => i.count,
                      )}
                    />
                  )}
                </QueryState>
              )}
            </Card>
          </Col>
        </Row>
      )}
    </QueryState>
  );
}

function ActionTab({ filter }: { filter: AppFilter }) {
  const { token } = theme.useToken();
  const { range, interval } = useAppQuery(filter);
  const actions = useAppActions(range);
  const top = actions.data?.items.slice(0, 2).map((a) => a.name) ?? [];
  const series = useActionTimeseries({ ...range, interval, names: top.join(',') });
  const colors = [token.colorPrimary, token.colorSuccess];
  return (
    <QueryState query={actions}>
      {(d) => (
        <Row gutter={[16, 16]}>
          <Col xs={24} xl={10}>
            <Card
              title={`액션별 횟수 · 전체 ${formatCount(totalCount(d.items, (i) => i.count))}회`}
            >
              <Table<ActionStat>
                rowKey="name"
                pagination={false}
                dataSource={d.items}
                locale={{ emptyText: '이 기간에는 유저 액션이 없어요.' }}
                columns={[
                  { title: '액션', dataIndex: 'name', render: (v: string) => actionLabel(v) },
                  { title: '횟수', dataIndex: 'count', align: 'right', render: formatCount },
                ]}
              />
            </Card>
          </Col>
          <Col xs={24} xl={14}>
            <Card
              title={interval === 'hour' ? '시간대별 추이' : '날짜별 추이'}
              extra="상위 2개"
              style={{ height: '100%' }}
            >
              {top.length === 0 ? (
                // 액션이 없으면 추이 조회를 하지 않으므로, 기간 전체를 0으로 그린다.
                <TrendChart
                  data={pivotByTime(
                    [],
                    () => '',
                    () => 0,
                    interval,
                    {
                      range,
                      keys: [NO_ACTION_KEY],
                    },
                  )}
                  series={[{ key: NO_ACTION_KEY, name: '액션', color: colors[0] }]}
                />
              ) : (
                <QueryState query={series}>
                  {(s) => (
                    <TrendChart
                      data={pivotByTime(
                        s.items,
                        (i) => i.name,
                        (i) => i.count,
                        s.interval,
                        { range, keys: top },
                      )}
                      series={top.map((name, i) => ({
                        key: name,
                        name: actionLabel(name),
                        color: colors[i],
                      }))}
                    />
                  )}
                </QueryState>
              )}
            </Card>
          </Col>
        </Row>
      )}
    </QueryState>
  );
}

function ErrorTab({
  filter,
  picked,
  onOpen,
}: {
  filter: AppFilter;
  picked: PickedError | null;
  onOpen: (installId: string, error: PickedError) => void;
}) {
  const { period } = usePeriod();
  const { range } = useAppQuery(filter);
  const resetKey = `${periodKey(period)}|${filter.appVersion ?? ''}|${filter.platform ?? ''}`;
  const [page, setPage] = usePageReset(resetKey);
  const pickKey = `${resetKey}|${page}`;
  const pickedId = picked?.key === pickKey ? picked.id : undefined;
  const userColumn: ColumnType<AppError> = {
    title: '사용자',
    dataIndex: 'installId',
    render: (v: string | null, r) =>
      v ? <UserLink installId={v} onOpen={() => onOpen(v, { id: r.id, key: pickKey })} /> : '-',
  };
  const summary = useAppErrorSummary(range);
  const errors = useAppErrors({ ...range, page, limit: 20 });
  return (
    <>
      <QueryState query={summary}>
        {(s) => (
          <Row gutter={[16, 16]}>
            <Col xs={12} lg={8}>
              <Card>
                <Statistic title="오류" value={formatCount(s.totals.errorCount)} />
              </Card>
            </Col>
            <Col xs={12} lg={8}>
              <Card>
                <Statistic title="오류 난 사용자" value={formatCount(s.totals.userCount)} />
              </Card>
            </Col>
            <Col xs={24} lg={8}>
              <Card>
                <Statistic
                  title="가장 많은 유형"
                  value={s.byType[0] ? errorLabel(s.byType[0].name) : '-'}
                />
              </Card>
            </Col>
          </Row>
        )}
      </QueryState>
      <Card
        title="최근 오류"
        extra={
          <Typography.Link href={CRASHLYTICS_URL} target="_blank">
            Crashlytics 열기
          </Typography.Link>
        }
      >
        <QueryState query={errors}>
          {(e) => (
            <Table<AppError>
              rowKey="id"
              dataSource={e.data}
              rowClassName={(r) => (r.id === pickedId ? 'ant-table-row-selected' : '')}
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: '이 기간에는 앱 오류가 없어요.' }}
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
                  render: (v: string) => formatKst(v),
                },
                {
                  title: '유형',
                  dataIndex: 'name',
                  render: (v: string) => <Tag color={errorTypeColor(v)}>{errorLabel(v)}</Tag>,
                },
                {
                  title: '화면',
                  dataIndex: 'route',
                  render: (v: string | null) => errorScreenLabel(v),
                },
                {
                  title: '버전 · OS',
                  render: (_, r) => `${r.appVersion} · ${osLabel(r.platform, r.osVersion)}`,
                },
                ...(STAGE_ENABLED.installHistory ? [userColumn] : []),
                { title: '내용', dataIndex: 'message', render: (v: string | null) => v ?? '-' },
              ]}
            />
          )}
        </QueryState>
      </Card>
    </>
  );
}

function FilterBar({ filter, onChange }: { filter: AppFilter; onChange: (f: AppFilter) => void }) {
  const meta = useAppMeta();
  const started = meta.data?.collectionStartedAt;
  return (
    <div style={grid}>
      <Alert
        type="info"
        showIcon
        message={
          started
            ? `수집 시작일 ${formatKst(started, 'YYYY-MM-DD')} (앱 2.0.1부터). 이전 버전 사용자는 집계되지 않아요.`
            : '아직 수집된 앱 이벤트가 없어요. 앱 2.0.1부터 집계돼요.'
        }
      />
      <Space wrap>
        <Select
          allowClear
          placeholder="앱 버전 전체"
          style={{ minWidth: 140 }}
          value={filter.appVersion}
          loading={meta.isPending}
          options={meta.data?.appVersions.map((v) => ({ value: v, label: v }))}
          onChange={(v?: string) => onChange({ ...filter, appVersion: v })}
        />
        <Select
          allowClear
          placeholder="플랫폼 전체"
          style={{ minWidth: 140 }}
          value={filter.platform}
          loading={meta.isPending}
          options={meta.data?.platforms.map((v) => ({
            value: v,
            label: platformLabel(v),
          }))}
          onChange={(v?: string) => onChange({ ...filter, platform: v })}
        />
      </Space>
    </div>
  );
}

export default function AppPage() {
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState<AppFilter>({});
  const [opened, setOpened] = useState<OpenedHistory | null>(null);
  // 오류 표의 선택된 줄은 기록 창을 닫아도 남고, 다른 사용자를 열면 풀린다.
  const [picked, setPicked] = useState<PickedError | null>(null);
  const openFromList = (installId: string) => {
    setPicked(null);
    setOpened({ installId });
  };
  const openFromError = (installId: string, error: PickedError) => {
    setPicked(error);
    setOpened({ installId, focusEventId: error.id });
  };
  // 탭 줄이 늘 같은 자리에 있게, 안내와 필터는 그것을 쓰는 탭 안쪽 맨 위에 둔다. 고른 값은 탭을 옮겨도 남는다.
  const tab = (node: ReactNode) => (
    <div style={grid}>
      <FilterBar filter={filter} onChange={setFilter} />
      {node}
    </div>
  );
  const askTab = { key: 'ask', label: 'AI 질문', children: <AskTab /> };
  return (
    <div style={grid}>
      <Tabs
        activeKey={pickTab(params.get('tab'), [
          'start',
          'screen',
          'action',
          'errors',
          ...(STAGE_ENABLED.askGrading ? ['ask'] : []),
        ])}
        onChange={(k) => setParams(withTab(params, k))}
        items={[
          {
            key: 'start',
            label: '사용자 시작',
            children: tab(<StartTab filter={filter} onOpen={openFromList} />),
          },
          { key: 'screen', label: '페이지 진입', children: tab(<ScreenTab filter={filter} />) },
          { key: 'action', label: '유저 액션', children: tab(<ActionTab filter={filter} />) },
          {
            key: 'errors',
            label: '오류',
            children: tab(<ErrorTab filter={filter} picked={picked} onOpen={openFromError} />),
          },
          ...(STAGE_ENABLED.askGrading ? [askTab] : []),
        ]}
      />
      {STAGE_ENABLED.installHistory && (
        <InstallHistoryDrawer opened={opened} onClose={() => setOpened(null)} />
      )}
    </div>
  );
}
