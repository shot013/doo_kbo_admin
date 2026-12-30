import { Alert, Button, Table, Typography, theme } from 'antd';
import type { ReactNode } from 'react';
import { answerText, noRowsText, rowCountNote } from './display';
import type { AskCell, AskQuestionDetail, AskTable } from './types';

const { Text, Title } = Typography;
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section>
      <Title level={5} style={{ margin: '0 0 4px' }}>
        {title}
        {note && (
          <Text type="secondary" style={{ fontWeight: 400, fontSize: 14, marginLeft: 8 }}>
            {note}
          </Text>
        )}
      </Title>
      {children}
    </section>
  );
}

function AnswerTable({
  table,
  rowCountThen,
  gradable,
  retrying,
  onRetry,
}: {
  table: AskTable;
  rowCountThen: number | null;
  gradable: boolean;
  retrying: boolean;
  onRetry: () => void;
}) {
  if (table.status === 'FAILED')
    return (
      <Alert
        type="warning"
        showIcon
        message="표를 다시 찾지 못했어요."
        description={`시간이 오래 걸렸거나 SQL을 실행하지 못했어요.${gradable ? ' 아래 SQL만 보고도 채점할 수 있어요.' : ''}`}
        action={
          <Button size="small" loading={retrying} onClick={onRetry}>
            다시 시도
          </Button>
        }
      />
    );
  const note = rowCountNote(rowCountThen, table.rowCount, table.hasMore);
  return (
    <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      {table.rowCount === 0 ? (
        <Text type="secondary">{noRowsText(rowCountThen)}</Text>
      ) : (
        <Table<{ key: number; cells: AskCell[] }>
          size="small"
          bordered
          pagination={false}
          scroll={{ x: 'max-content' }}
          dataSource={table.rows.map((cells, key) => ({ key, cells }))}
          columns={table.columns.map((c, i) => ({
            title: c.label,
            key: i,
            align: c.type === 'number' ? 'right' : undefined,
            render: (_, r) => r.cells[i] ?? '-',
          }))}
        />
      )}
      {note.changed ? (
        <Alert type="warning" showIcon message={note.text} />
      ) : (
        <Text type="secondary">{note.text}</Text>
      )}
    </div>
  );
}

/** 앱에 보인 답, 다시 찾은 표, SQL. SQL이 없는 질문은 표와 SQL 자리를 두지 않는다. */
export function AnswerSections({
  d,
  retrying,
  onRetry,
}: {
  d: AskQuestionDetail;
  retrying: boolean;
  onRetry: () => void;
}) {
  const { token } = theme.useToken();
  return (
    <>
      <Section title="앱에 보인 답">
        <Text>{answerText(d)}</Text>
      </Section>
      {d.table && (
        <Section title="답 표" note="저장된 SQL로 지금 다시 찾은 결과예요">
          <AnswerTable
            table={d.table}
            rowCountThen={d.rowCountThen}
            gradable={d.gradable}
            retrying={retrying}
            onRetry={onRetry}
          />
        </Section>
      )}
      {d.sql && (
        <Section
          title={d.suggestion ? '정해 둔 SQL' : 'AI가 만든 SQL'}
          note={
            d.status === 'ERROR' ? '마지막으로 만든 SQL이에요. 표는 다시 찾지 않아요' : undefined
          }
        >
          <pre
            style={{
              margin: 0,
              padding: 12,
              background: token.colorFillTertiary,
              borderRadius: token.borderRadius,
              fontFamily: MONO,
              fontSize: 13,
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
            }}
          >
            {d.sql}
          </pre>
        </Section>
      )}
    </>
  );
}
