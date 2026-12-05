// 사용자 시작 탭의 사용자 목록(KAN-135). 고른 기간에 기록을 보낸 설치를 마지막으로 쓴 순서로 보인다.
import { InfoCircleOutlined } from '@ant-design/icons';
import { Button, Card, Table, Tag, Tooltip, Typography } from 'antd';
import { formatCount, formatKst } from '../../shared/format/format';
import { QueryState } from '../../shared/layout/QueryState';
import { usePageReset } from '../../shared/layout/usePageReset';
import { usePeriod } from '../../shared/period/PeriodContext';
import { periodKey } from '../../shared/period/period';
import { useAppInstalls } from './api';
import { osLabel } from './display';
import { isNewInstall, shortId } from './history';
import type { AppFilter, AppInstall } from './types';

const { Text } = Typography;
const PAGE_SIZE = 20;
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

/** 설치 id 앞 8자리를 보이고, 누르면 그 사용자의 기록 창을 연다. */
export function UserLink({ installId, onOpen }: { installId: string; onOpen: () => void }) {
  return (
    <Button
      type="link"
      size="small"
      aria-label={`사용자 ${shortId(installId)} 기록 열기`}
      style={{ fontFamily: MONO, padding: '0 4px', marginLeft: -4 }}
      onClick={(ev) => {
        ev.stopPropagation();
        onOpen();
      }}
    >
      {shortId(installId)}
    </Button>
  );
}

function LastUsed({ r }: { r: AppInstall }) {
  if (r.lastUsedAt) return <>{formatKst(r.lastUsedAt)}</>;
  return (
    <Tooltip title="90일이 지나 시각 기록은 지워졌어요. 날짜만 남아 있어요.">
      <span>
        {r.lastUsedDate}{' '}
        <Text type="secondary">
          <InfoCircleOutlined aria-label="날짜만 남은 이유" />
        </Text>
      </span>
    </Tooltip>
  );
}

export function InstallListCard({
  filter,
  onOpen,
}: {
  filter: AppFilter;
  onOpen: (installId: string) => void;
}) {
  const { period } = usePeriod();
  const [page, setPage] = usePageReset(
    `${periodKey(period)}|${filter.appVersion ?? ''}|${filter.platform ?? ''}`,
  );
  const q = useAppInstalls({
    from: period.from,
    to: period.to,
    ...filter,
    page,
    limit: PAGE_SIZE,
  });
  return (
    <Card
      title={
        <>
          사용자 목록
          {q.data && (
            <Text type="secondary" style={{ fontWeight: 400, marginLeft: 8 }}>
              {formatCount(q.data.total)}명
            </Text>
          )}
        </>
      }
    >
      <QueryState query={q}>
        {(d) => (
          <>
            <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
              설치 1개를 사용자 1명으로 세요. 마지막으로 쓴 순서이고, 시각은 휴대폰 시계 기준이에요.
              사용자를 누르면 기록이 열려요.
            </Text>
            <Table<AppInstall>
              rowKey="installId"
              dataSource={d.data}
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: '이 기간에는 사용자가 없어요.' }}
              pagination={{
                current: d.page,
                pageSize: d.limit,
                total: d.total,
                onChange: setPage,
                showSizeChanger: false,
                hideOnSinglePage: false,
              }}
              columns={[
                {
                  title: '사용자',
                  dataIndex: 'installId',
                  fixed: 'left',
                  render: (v: string) => <UserLink installId={v} onOpen={() => onOpen(v)} />,
                },
                {
                  title: '처음 본 날',
                  dataIndex: 'firstSeenDate',
                  render: (v: string) => (
                    <>
                      {v}
                      {isNewInstall(v, period.from) && (
                        <Tag color="success" style={{ marginLeft: 8 }}>
                          새 설치
                        </Tag>
                      )}
                    </>
                  ),
                },
                {
                  title: (
                    <>
                      마지막 사용{' '}
                      <Tooltip title="조회 기간과 상관없이 이 사용자가 가장 최근에 쓴 시각이에요.">
                        <Text type="secondary" style={{ fontWeight: 400 }}>
                          <InfoCircleOutlined aria-label="마지막 사용의 뜻" />
                        </Text>
                      </Tooltip>
                    </>
                  ),
                  key: 'lastUsed',
                  render: (_, r) => <LastUsed r={r} />,
                },
                {
                  title: '기간 안에 사용한 날',
                  dataIndex: 'activeDays',
                  align: 'right',
                  render: (v: number) => `${formatCount(v)}일`,
                },
                {
                  title: '버전 · OS',
                  key: 'version',
                  render: (_, r) => `${r.appVersion} · ${osLabel(r.platform, r.osVersion)}`,
                },
              ]}
            />
          </>
        )}
      </QueryState>
    </Card>
  );
}
