import { Card, Segmented, Space, Table, Tabs, Tag, Typography, theme } from 'antd';
import { useSearchParams } from 'react-router-dom';
import { formatKst } from '../../shared/format/format';
import { pivotByTime } from '../../shared/format/timeseries';
import { TrendChart } from '../../shared/layout/charts';
import { QueryState } from '../../shared/layout/QueryState';
import { pickTab } from '../../shared/layout/tabs';
import { usePageReset } from '../../shared/layout/usePageReset';
import { usePeriod } from '../../shared/period/PeriodContext';
import { periodKey } from '../../shared/period/period';
import { parseScope } from './scope';
import { ApiTab } from './sections/ApiTab';
import { errorStatusRows, statusGroup } from './statusGroup';
import { useServerErrors, useStatusCodes } from './api';
import type { ApiScope, ServerError } from './types';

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
      // 넓은 표가 페이지 전체를 넓히지 않고 카드 안에서만 옆으로 밀리게 한다.
      style={{ minWidth: 0 }}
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
            <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0, 1fr)' }}>
              <ApiTab key={scope} scope={scope} />
            </div>
          ),
        },
        {
          key: 'errors',
          label: '오류',
          children: (
            <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0, 1fr)' }}>
              <ErrorTab key={scope} scope={scope} />
            </div>
          ),
        },
      ]}
    />
  );
}
