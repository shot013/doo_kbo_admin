import { formatKst } from '../format/format';
import type { AppNotice, AppNoticeStatus, AppNoticeType } from './types';

export const NOTICE_TYPES: Record<AppNoticeType, { label: string; color: string }> = {
  maintenance: { label: '점검', color: 'gold' },
  force_update: { label: '강제 업데이트', color: 'green' },
  etc: { label: '그 외', color: 'default' },
};

export const NOTICE_STATUSES: Record<AppNoticeStatus, { label: string; color: string }> = {
  active: { label: '노출 중', color: 'error' },
  scheduled: { label: '예약', color: 'processing' },
  off: { label: '꺼짐', color: 'default' },
  ended: { label: '종료', color: 'default' },
};

/** 모르는 값이 와도 화면이 깨지지 않게 원본을 그대로 보인다. */
export function typeInfo(type: string): { label: string; color: string } {
  return NOTICE_TYPES[type as AppNoticeType] ?? { label: type, color: 'default' };
}

export function statusInfo(status: string): { label: string; color: string } {
  return NOTICE_STATUSES[status as AppNoticeStatus] ?? { label: status, color: 'default' };
}

const PRIORITY: Record<string, number> = { maintenance: 0, force_update: 1, etc: 2 };

/**
 * 지금 앱에 뜨는 공지. 노출 중인 것 가운데 점검 > 강제 업데이트 > 그 외, 같은 종류는 최근 수정 순(서버 판정과 같은 순서).
 */
export function blockingNotice(items: AppNotice[]): AppNotice | null {
  const active = items.filter((n) => n.status === 'active');
  active.sort(
    (a, b) =>
      (PRIORITY[a.type] ?? 9) - (PRIORITY[b.type] ?? 9) || b.updatedAt.localeCompare(a.updatedAt),
  );
  return active[0] ?? null;
}

type Period = Pick<AppNotice, 'startsAt' | 'endsAt'>;

/** 목록과 확인 창의 노출 기간 칸. */
export function periodText({ startsAt, endsAt }: Period): string {
  if (startsAt && endsAt) return `${formatKst(startsAt)} ~ ${formatKst(endsAt)}`;
  if (startsAt) return `${formatKst(startsAt)}부터 계속`;
  if (endsAt) return `${formatKst(endsAt)}까지`;
  return '켜 둔 동안 계속';
}

/** 경고의 "언제까지" 부분. */
export function untilText({ endsAt }: Pick<AppNotice, 'endsAt'>): string {
  return endsAt ? `${formatKst(endsAt)}까지` : '끌 때까지';
}

export function targetText({ type, minVersion }: Pick<AppNotice, 'type' | 'minVersion'>): string {
  return type === 'force_update' && minVersion ? `${minVersion} 미만` : '모든 버전';
}
