import { Card, Table, Tag, Typography } from 'antd';
import { formatKst } from '../../shared/format/format';
import { QueryState } from '../../shared/layout/QueryState';
import { useScrapeStatus } from '../../shared/scrapeStatus/api';
import {
  cycleLabel,
  problemReason,
  sortByProblem,
  sourceLabel,
  stateTag,
} from '../../shared/scrapeStatus/labels';
import type { ScrapeStatusItem } from '../../shared/scrapeStatus/types';

export function ScrapeStatusCard() {
  const q = useScrapeStatus();
  return (
    <Card
      title="지금 수집 상태"
      extra={`고른 기간과 관계없이 지금 기준${q.data ? (q.data.inSeason ? ' · 시즌 중' : ' · 비시즌') : ''}`}
    >
      <QueryState query={q} isEmpty={(d) => d.items.length === 0}>
        {(d) => (
          <Table<ScrapeStatusItem>
            rowKey="sourceName"
            dataSource={sortByProblem(d.items)}
            pagination={false}
            scroll={{ x: 'max-content' }}
            columns={[
              {
                title: '소스',
                dataIndex: 'sourceName',
                render: (v: string) => (
                  <>
                    <div>{sourceLabel(v)}</div>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      {v}
                    </Typography.Text>
                  </>
                ),
              },
              {
                title: '상태',
                key: 'state',
                render: (_, r) => {
                  const tag = stateTag(r);
                  const reason = problemReason(r);
                  return (
                    <>
                      <Tag color={tag.tone}>{tag.text}</Tag>
                      {reason && (
                        <div>
                          <Typography.Text type="danger" style={{ fontSize: 12 }}>
                            {reason}
                          </Typography.Text>
                        </div>
                      )}
                    </>
                  );
                },
              },
              { title: '주기', key: 'cycle', render: (_, r) => cycleLabel(r, d.inSeason) },
              {
                title: '마지막 실행',
                dataIndex: 'lastRunAt',
                render: (v: string | null) => formatKst(v),
              },
              {
                title: '다음 예정',
                dataIndex: 'nextExpectedAt',
                render: (v: string | null) => formatKst(v),
              },
            ]}
          />
        )}
      </QueryState>
    </Card>
  );
}
