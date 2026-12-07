import { Tag, theme } from 'antd';
import { routeFeature } from '../routeFeature';
import { routeLabel } from '../scope';
import type { EndpointStat } from '../types';

/**
 * "시간대별 호출" 카드 제목 옆, 고른 줄 표시. "기능 이름 · 메서드 주소"로 보이고,
 * 자리가 모자라면 주소 뒤쪽만 줄인다(기능 이름과 닫기는 항상 보인다).
 */
export function SelectedRouteTag({ row, onClose }: { row: EndpointStat; onClose: () => void }) {
  const { token } = theme.useToken();
  const feature = routeFeature(row.method, row.route);
  return (
    <Tag
      closable
      onClose={onClose}
      color={feature.kind === 'unnamed' ? 'warning' : undefined}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        maxWidth: '100%',
        marginInlineEnd: 0,
        fontWeight: 400,
        fontSize: 13,
        paddingBlock: 2,
      }}
    >
      {/* 없는 주소는 주소 칸 문구가 이미 "없는 주소"라 이름을 한 번만 보인다. */}
      {feature.kind !== 'unmatched' && (
        <span style={{ fontWeight: 600, flex: 'none' }}>
          {feature.name}
          <span style={{ fontWeight: 400, margin: '0 6px', opacity: 0.45 }}>·</span>
        </span>
      )}
      <span
        style={{
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          // 이름 없음일 때 주소까지 주황이면 읽기 어려워 보통 글자색으로 둔다.
          color: feature.kind === 'named' ? token.colorTextSecondary : token.colorText,
        }}
      >
        {row.method} {routeLabel(row.route)}
      </span>
    </Tag>
  );
}
