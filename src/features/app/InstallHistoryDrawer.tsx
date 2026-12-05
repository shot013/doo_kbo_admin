// 사용자 기록 창(KAN-135). 한 설치의 요약과 최근 90일 기록을 실행별로 보인다.
// 위쪽의 조회 기간과 앱 버전·플랫폼 필터는 적용하지 않는다.
import { ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Descriptions,
  Divider,
  Drawer,
  Empty,
  Grid,
  Skeleton,
  Space,
  Tag,
  Tooltip,
  Typography,
  theme,
} from 'antd';
import { useEffect, useRef } from 'react';
import { formatCount, formatKst } from '../../shared/format/format';
import { useInstallEvents, useInstallSummary, useResetInstallHistory } from './api';
import { osLabel } from './display';
import {
  dayLine,
  eventLine,
  flattenPages,
  groupBySession,
  kstDay,
  sessionMeta,
  type OpenedHistory,
  sessionTitle,
  shortId,
  type ParamItem,
  type SessionGroup,
} from './history';
import type { AppEventType, AppInstallEvent, AppInstallSummary } from './types';

const { Text, Paragraph } = Typography;
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const DATE_ONLY = '90일이 지나 시각 기록은 지워졌어요. 날짜만 남아 있어요.';

const TYPE_TAG: Record<AppEventType, { label: string; color: string }> = {
  start: { label: '시작', color: 'success' },
  screen: { label: '화면', color: 'processing' },
  action: { label: '액션', color: 'purple' },
  error: { label: '오류', color: 'error' },
};

function Summary({ s }: { s: AppInstallSummary }) {
  const narrow = !Grid.useBreakpoint().sm;
  return (
    <Descriptions
      size="small"
      bordered={!narrow}
      layout={narrow ? 'vertical' : 'horizontal'}
      colon={false}
      column={2}
      styles={
        narrow ? { content: { paddingBottom: 4 } } : { label: { width: 140, whiteSpace: 'nowrap' } }
      }
      items={[
        { key: 'first', label: '처음 본 날', children: s.firstSeenDate },
        {
          key: 'last',
          label: '마지막 사용',
          children: s.lastUsedAt ? (
            formatKst(s.lastUsedAt)
          ) : (
            <Tooltip title={DATE_ONLY}>
              <span>
                {s.lastUsedDate} <Text type="secondary">(날짜만)</Text>
              </span>
            </Tooltip>
          ),
        },
        {
          key: 'version',
          label: '앱 버전 · OS',
          children: `${s.appVersion} · ${osLabel(s.platform, s.osVersion)}`,
        },
        { key: 'days', label: '사용한 날 (전체)', children: `${formatCount(s.activeDays)}일` },
        { key: 'runs', label: '실행 (최근 90일)', children: `${formatCount(s.sessionCount)}번` },
        { key: 'errors', label: '오류 (최근 90일)', children: `${formatCount(s.errorCount)}건` },
      ]}
    />
  );
}

/** 함께 온 값. 줄인 값은 올리거나 누르면 전체가 보인다. */
function Params({ items }: { items: ParamItem[] }) {
  if (items.length === 0) return null;
  return (
    <Text type="secondary">
      {items.map((it, i) => (
        <span key={it.key}>
          {i === 0 ? ' · ' : ', '}
          {it.key}:{' '}
          {it.full ? (
            <Tooltip title={it.full} trigger={['hover', 'click']}>
              <span style={{ textDecoration: 'underline dotted', cursor: 'help' }}>{it.text}</span>
            </Tooltip>
          ) : (
            it.text
          )}
        </span>
      ))}
    </Text>
  );
}

function EventContent({ e }: { e: AppInstallEvent }) {
  const line = eventLine(e);
  if (e.type === 'error')
    return (
      <Paragraph
        style={{ margin: 0 }}
        ellipsis={{
          rows: 2,
          expandable: 'collapsible',
          symbol: (expanded) => (expanded ? '접기' : '더 보기'),
        }}
      >
        {line.main}
        <Params items={line.params} />
      </Paragraph>
    );
  return (
    <Text>
      {line.main}
      {line.sub && <Text type="secondary"> {line.sub}</Text>}
      <Params items={line.params} />
    </Text>
  );
}

function EventRow({ e, focused }: { e: AppInstallEvent; focused: boolean }) {
  const { token } = theme.useToken();
  const tag = TYPE_TAG[e.type] ?? { label: e.type, color: 'default' };
  return (
    <div
      data-focused={focused || undefined}
      style={{
        display: 'grid',
        gridTemplateColumns: '44px 48px minmax(0, 1fr)',
        gap: 8,
        alignItems: 'start',
        padding: '8px 16px',
        borderTop: `1px solid ${token.colorBorderSecondary}`,
        background: focused ? token.colorErrorBg : undefined,
        boxShadow: focused ? `inset 3px 0 0 ${token.colorError}` : undefined,
      }}
    >
      <Tooltip title={formatKst(e.occurredAt, 'MM/DD HH:mm:ss')}>
        <Text type="secondary" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {formatKst(e.occurredAt, 'HH:mm')}
        </Text>
      </Tooltip>
      <Tag color={tag.color} style={{ margin: 0, textAlign: 'center' }}>
        {tag.label}
      </Tag>
      <div style={{ minWidth: 0 }}>
        {focused && (
          <Text strong type="danger" style={{ display: 'block', fontSize: 12 }}>
            오류 탭에서 누른 오류
          </Text>
        )}
        <EventContent e={e} />
      </div>
    </div>
  );
}

function DateRow({ iso }: { iso: string }) {
  const { token } = theme.useToken();
  return (
    <div
      style={{
        padding: '4px 16px',
        borderTop: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorFillQuaternary,
      }}
    >
      <Text type="secondary" style={{ fontSize: 12 }}>
        {dayLine(iso)}
      </Text>
    </div>
  );
}

function Session({ g, focusEventId }: { g: SessionGroup; focusEventId?: number }) {
  const { token } = theme.useToken();
  const title = sessionTitle(g);
  return (
    <section
      style={{
        border: `1px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadiusLG,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          justifyContent: 'space-between',
          padding: '8px 16px',
          background: token.colorFillAlter,
        }}
      >
        <Text strong>
          {title.strong}
          {title.rest && (
            <Text type="secondary" style={{ fontWeight: 400 }}>
              {' '}
              · {title.rest}
            </Text>
          )}
        </Text>
        <Text type="secondary">{sessionMeta(g)}</Text>
      </div>
      {g.events.map((e, i) => {
        const prev = g.events[i - 1];
        const newDay = g.multiDay && (!prev || kstDay(prev.occurredAt) !== kstDay(e.occurredAt));
        return (
          <div key={e.id}>
            {newDay && <DateRow iso={e.occurredAt} />}
            <EventRow e={e} focused={e.id === focusEventId} />
          </div>
        );
      })}
    </section>
  );
}

/** 더 보기 버튼. 불러오는 중에는 글이 바뀌고, 실패하면 그 자리에 오류와 다시 시도를 보인다. */
function MoreButton({
  loading,
  failed,
  label,
  failText,
  onLoad,
}: {
  loading: boolean;
  failed: boolean;
  label: string;
  failText: string;
  onLoad: () => void;
}) {
  if (failed && !loading)
    return (
      <Alert
        type="error"
        showIcon
        message={failText}
        action={
          <Button size="small" onClick={onLoad}>
            다시 시도
          </Button>
        }
      />
    );
  return (
    <Button block loading={loading} onClick={onLoad}>
      {loading ? '불러오는 중이에요' : label}
    </Button>
  );
}

function scrollToFocused(root: HTMLElement | null) {
  root?.querySelector('[data-focused]')?.scrollIntoView({ block: 'center' });
}

function Events({ installId, focusEventId }: { installId: string; focusEventId?: number }) {
  const q = useInstallEvents(installId, focusEventId);
  const root = useRef<HTMLDivElement>(null);
  const items = q.data ? flattenPages(q.data.pages) : [];
  const focusShown = focusEventId !== undefined && items.some((e) => e.id === focusEventId);

  // 누른 오류가 처음 보일 때(창을 열 때, 새로고침 뒤) 한 번만 그 자리로 내려간다.
  // 더 보기로 기록이 늘어날 때는 보던 자리를 그대로 둔다.
  useEffect(() => {
    if (focusShown) scrollToFocused(root.current);
  }, [focusShown]);

  if (q.isPending) return <Skeleton active paragraph={{ rows: 6 }} />;
  if (q.isError && !q.data)
    return (
      <Alert
        type="error"
        showIcon
        message="기록을 불러오지 못했어요."
        description="잠시 뒤에 다시 시도해 주세요."
        action={
          <Button size="small" onClick={() => void q.refetch()}>
            다시 시도
          </Button>
        }
      />
    );
  const pages = q.data.pages;
  const hasNewer = pages[0]?.hasNewer ?? false;
  const hasOlder = pages[pages.length - 1]?.hasOlder ?? false;
  if (items.length === 0)
    return (
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description={
          <>
            최근 90일 동안 들어온 기록이 없어요.
            <br />
            90일이 지난 기록은 자동으로 지워져요.
          </>
        }
      />
    );
  // 누른 오류가 최신 묶음 밖이면 서버가 그 자리부터 준다. 처음 받은 묶음에 더 새 기록이 있었는지로 안다.
  const firstIndex = q.data.pageParams.findIndex((p) => p.around !== undefined);
  const far = pages[firstIndex]?.hasNewer ?? false;
  return (
    <div ref={root} style={{ display: 'grid', gap: 12 }}>
      {focusShown && (
        <Alert
          type="info"
          showIcon
          style={{ position: 'sticky', top: 0, zIndex: 1 }}
          message={
            far
              ? '오류 탭에서 누른 오류가 있는 자리부터 보여 드려요. 위아래로 이어 볼 수 있어요.'
              : '오류 탭에서 누른 오류가 있는 자리로 내려왔어요.'
          }
          action={
            <Button size="small" type="link" onClick={() => scrollToFocused(root.current)}>
              누른 오류로 이동
            </Button>
          }
        />
      )}
      {hasNewer && (
        <MoreButton
          loading={q.isFetchingPreviousPage}
          failed={q.isFetchPreviousPageError}
          label="더 새 기록 보기"
          failText="더 새 기록을 불러오지 못했어요."
          onLoad={() => void q.fetchPreviousPage()}
        />
      )}
      {groupBySession(items, hasOlder, hasNewer).map((g) => (
        <Session key={`${g.sessionId}:${g.events[0].id}`} g={g} focusEventId={focusEventId} />
      ))}
      {hasOlder ? (
        <MoreButton
          loading={q.isFetchingNextPage}
          failed={q.isFetchNextPageError}
          label="이전 기록 더 보기"
          failText="이전 기록을 불러오지 못했어요."
          onLoad={() => void q.fetchNextPage()}
        />
      ) : (
        <Divider plain style={{ margin: '4px 0' }}>
          <Text type="secondary" style={{ fontSize: 13 }}>
            최근 90일 기록은 여기까지예요
          </Text>
        </Divider>
      )}
    </div>
  );
}

function SummarySection({ installId }: { installId: string }) {
  const q = useInstallSummary(installId);
  if (q.isPending) return <Skeleton active paragraph={{ rows: 3 }} title={false} />;
  if (q.isError)
    return (
      <Alert
        type="error"
        showIcon
        message="요약을 불러오지 못했어요."
        description={q.error.message}
        action={
          <Button size="small" onClick={() => void q.refetch()}>
            다시 시도
          </Button>
        }
      />
    );
  return <Summary s={q.data} />;
}

function HistoryBody({ opened }: { opened: OpenedHistory }) {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <Text
          copyable={{ text: opened.installId, tooltips: ['설치 id 복사', '복사했어요'] }}
          style={{ fontFamily: MONO, fontSize: 13, wordBreak: 'break-all' }}
        >
          {opened.installId}
        </Text>
        <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
          설치 1개 기준이에요. 앱 데이터를 지우면 다른 사용자로 보여요.
        </Text>
      </div>
      <SummarySection installId={opened.installId} />
      <div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '2px 12px',
            alignItems: 'baseline',
            marginBottom: 8,
          }}
        >
          <Typography.Title level={5} style={{ margin: 0 }}>
            기록
          </Typography.Title>
          <Text type="secondary">
            최근 90일 · 최신순 · 화면 위쪽의 조회 기간과 필터는 적용하지 않아요
          </Text>
        </div>
        <Events installId={opened.installId} focusEventId={opened.focusEventId} />
      </div>
    </div>
  );
}

function RefreshButton({ installId }: { installId: string }) {
  const reset = useResetInstallHistory(installId);
  return (
    <Button
      icon={<ReloadOutlined />}
      aria-label="사용자 기록 새로고침"
      onClick={() => void reset()}
    >
      새로고침
    </Button>
  );
}

export function InstallHistoryDrawer({
  opened,
  onClose,
}: {
  opened: OpenedHistory | null;
  onClose: () => void;
}) {
  return (
    <Drawer
      open={opened !== null}
      width="min(720px, 100vw)"
      onClose={onClose}
      destroyOnHidden
      title={
        <Space size={8}>
          사용자 기록
          {opened && (
            <Text type="secondary" style={{ fontFamily: MONO, fontWeight: 400 }}>
              {shortId(opened.installId)}
            </Text>
          )}
        </Space>
      }
      extra={opened && <RefreshButton installId={opened.installId} />}
    >
      {opened && (
        <HistoryBody key={`${opened.installId}:${opened.focusEventId ?? ''}`} opened={opened} />
      )}
    </Drawer>
  );
}
