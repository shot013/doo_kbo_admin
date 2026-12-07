import { Card, Grid, Space, Table, Tag, Tooltip, Typography } from 'antd';
import {
  compareNullable,
  errorRateHealth,
  formatCount,
  formatMs,
  formatPercent,
} from '../../../shared/format/format';
import { HealthTag } from '../../../shared/layout/HealthTag';
import { countUnnamedRoutes, routeFeature } from '../routeFeature';
import { categoryTag, routeLabel } from '../scope';
import type { ApiCategory, ApiScope, EndpointStat } from '../types';

const titleRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '4px 16px',
  padding: '12px 0',
} as const;

function CategoryTag({ category }: { category: ApiCategory }) {
  const { text, color } = categoryTag(category);
  return <Tag color={color}>{text}</Tag>;
}

function FeatureTag({ row }: { row: EndpointStat }) {
  const feature = routeFeature(row.method, row.route);
  if (feature.kind !== 'unnamed') {
    return <Tag style={{ marginInlineEnd: 0 }}>{feature.name}</Tag>;
  }
  // 이름표를 채워야 한다는 뜻으로 경고 색을 쓴다(DB 화면 기능 열과 같은 표시).
  return (
    <Tooltip placement="topLeft" title="기능 이름표에 아직 없는 주소예요. 이름을 추가해야 해요.">
      <Tag color="warning" style={{ marginInlineEnd: 0 }}>
        {feature.name}
      </Tag>
    </Tooltip>
  );
}

/** 서버 > API 호출 탭의 "API별 현황" 표. 줄을 누르면 위 "시간대별 호출" 추이가 그 줄로 바뀐다. */
export function EndpointTable({
  items,
  scope,
  selected,
  onSelect,
}: {
  items: EndpointStat[];
  scope: ApiScope;
  selected: EndpointStat | null;
  onSelect: (row: EndpointStat) => void;
}) {
  const screens = Grid.useBreakpoint();
  const unnamedCount = countUnnamedRoutes(items);

  return (
    <Card
      title={
        <div style={titleRowStyle}>
          <Space size={12}>
            <span>API별 현황</span>
            {unnamedCount > 0 && (
              <Tooltip
                placement="bottomLeft"
                title={
                  scope === 'app'
                    ? '앱 API 줄만 센 수예요. 관리자·운영 주소까지 보려면 "전체"에서 확인해요.'
                    : '이 기간의 모든 주소 중 기능 이름표에 없는 줄 수예요.'
                }
              >
                <Tag color="warning" style={{ marginInlineEnd: 0, fontWeight: 400 }}>
                  이름 없음 {unnamedCount}개
                </Tag>
              </Tooltip>
            )}
          </Space>
          <span style={{ fontWeight: 400, fontSize: 14 }}>행을 누르면 위 추이가 바뀌어요</span>
        </div>
      }
    >
      <Table<EndpointStat>
        // 기능 열이 늘어도 창 1100의 앱 API 보기에서 오류율까지 옆으로 밀지 않고 보이게 칸 여백을 줄인다.
        size="middle"
        // 표가 카드보다 넓으면 표만 옆으로 밀고, 줄이 많아 표 끝이 화면 밖이면 머리줄과 미는 막대를 창에 붙인다.
        sticky
        rowKey={(r) => `${r.method} ${r.route}`}
        dataSource={items}
        locale={{ emptyText: '이 기간에는 호출이 없어요.' }}
        pagination={false}
        scroll={{ x: 'max-content' }}
        onRow={(r) => ({ onClick: () => onSelect(r), style: { cursor: 'pointer' } })}
        rowClassName={(r) =>
          selected && r.route === selected.route && r.method === selected.method
            ? 'ant-table-row-selected'
            : ''
        }
        columns={[
          {
            title: '기능',
            key: 'feature',
            // 768px보다 좁으면 남는 자리가 적어 붙이지 않는다.
            fixed: screens.md ? 'left' : undefined,
            render: (_, r) => <FeatureTag row={r} />,
          },
          {
            title: 'API',
            render: (_, r) => (
              <Space>
                <Tag color={r.method === 'GET' ? 'blue' : 'purple'} style={{ marginInlineEnd: 0 }}>
                  {r.method}
                </Tag>
                <Typography.Text code style={{ whiteSpace: 'nowrap' }}>
                  {routeLabel(r.route)}
                </Typography.Text>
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
            // 한 줄이면 이 열이 표에서 가장 넓어져 창 1100에서 넘친다.
            title: (
              <span style={{ display: 'inline-block', lineHeight: 1.3 }}>
                오류율
                <br />
                <span style={{ fontWeight: 400, fontSize: 12 }}>(5xx)</span>
              </span>
            ),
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
  );
}
