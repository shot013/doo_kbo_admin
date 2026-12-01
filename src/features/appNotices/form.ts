import dayjs, { type Dayjs } from 'dayjs';
import 'dayjs/locale/ko';
import { formatKst, KST } from '../../shared/format/format';
import type { AppNotice, AppNoticeInput, AppNoticeType } from './types';

export const TITLE_MAX = 30;
export const MESSAGE_MAX = 300;
export const VERSION_PATTERN = /^\d+\.\d+\.\d+$/;

export interface NoticeFormValues {
  type: AppNoticeType;
  title: string;
  message: string;
  minVersion?: string;
  range?: [Dayjs | null, Dayjs | null];
  enabled: boolean;
}

// 노출 기간 선택기는 브라우저 시간대와 무관하게 한국 시간 벽시계로 보이고 읽는다.
const toPicker = (iso: string | null) => (iso ? dayjs(iso).tz(KST) : null);
const fromPicker = (d: Dayjs | null | undefined) =>
  d ? dayjs.tz(d.format('YYYY-MM-DDTHH:mm'), KST).toISOString() : null;

/** 수정이면 공지 값으로, 새 공지면 점검·꺼짐으로 폼을 채운다. */
export function toFormValues(n?: AppNotice): NoticeFormValues {
  if (!n) return { type: 'maintenance', title: '', message: '', enabled: false };
  return {
    type: n.type,
    title: n.title,
    message: n.message,
    minVersion: n.minVersion ?? undefined,
    range: n.startsAt || n.endsAt ? [toPicker(n.startsAt), toPicker(n.endsAt)] : undefined,
    enabled: n.enabled,
  };
}

/** 폼 값을 서버 본문으로. 시각은 한국 시간으로 읽어 분 단위 ISO UTC로, 최소 버전은 강제 업데이트일 때만. */
export function toInput(v: NoticeFormValues): AppNoticeInput {
  return {
    type: v.type,
    title: v.title.trim(),
    message: v.message.trim(),
    enabled: v.enabled,
    startsAt: fromPicker(v.range?.[0]),
    endsAt: fromPicker(v.range?.[1]),
    minVersion: v.type === 'force_update' ? (v.minVersion?.trim() ?? null) : null,
  };
}

/** 종료가 시작보다 뒤가 아니면 안내 문구, 괜찮으면 null. */
export function rangeError(range: NoticeFormValues['range']): string | null {
  const [s, e] = range ?? [];
  if (s && e && !e.isAfter(s)) return '종료는 시작보다 뒤여야 해요.';
  return null;
}

/** 세 자리 버전 비교. a가 b보다 높으면 양수. */
export function compareVersion(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i += 1) if (pa[i] !== pb[i]) return (pa[i] ?? 0) - (pb[i] ?? 0);
  return 0;
}

/** 사용자들이 쓰는 버전 중 가장 높은 것. `2.1.0+19`처럼 붙은 빌드 번호는 뗀다. */
export function latestVersion(versions: string[]): string | null {
  const valid = versions.map((v) => v.split('+')[0]).filter((v) => VERSION_PATTERN.test(v));
  if (valid.length === 0) return null;
  return valid.reduce((max, v) => (compareVersion(v, max) > 0 ? v : max));
}

/** 최소 버전이 지금 가장 높은 버전보다 높으면(업데이트해도 못 들어올 수 있음) true. */
export function isAboveLatest(minVersion: string | undefined, latest: string | null): boolean {
  if (!minVersion || !latest || !VERSION_PATTERN.test(minVersion)) return false;
  return compareVersion(minVersion, latest) > 0;
}

type ConfirmTarget = Pick<AppNoticeInput, 'type' | 'startsAt' | 'endsAt' | 'minVersion'>;

/** 켤 때 확인 창의 첫 문장 조각: "켜면 {when} {who} 이 팝업을 보고 앱에 들어올 수 없어요." */
export function confirmLead(n: ConfirmTarget): { when: string; who: string } {
  const { startsAt: s, endsAt: e } = n;
  const sameDay = s && e && formatKst(s, 'YYYYMMDD') === formatKst(e, 'YYYYMMDD');
  const end = e ? formatKst(e, sameDay ? 'HH:mm' : 'MM/DD HH:mm') : '';
  let when = '지금부터 끌 때까지';
  if (s && e) when = `${formatKst(s)}부터 ${end}까지`;
  else if (s) when = `${formatKst(s)}부터 끌 때까지`;
  else if (e) when = `지금부터 ${end}까지`;
  const who =
    n.type === 'force_update' && n.minVersion
      ? `${n.minVersion}보다 낮은 버전으로 앱을 여는 사용자가`
      : '앱을 여는 모든 사용자가';
  return { when, who };
}

/** 미리보기 팝업의 "점검 시간". 앱과 같이 점검이고 시작·종료가 모두 있을 때만. */
export function previewPeriod(
  type: AppNoticeType,
  range: NoticeFormValues['range'],
): string | undefined {
  const [s, e] = range ?? [];
  if (type !== 'maintenance' || !s || !e) return undefined;
  const ks = s.locale('ko');
  const ke = e.locale('ko');
  const endText = ks.isSame(ke, 'day') ? ke.format('HH:mm') : ke.format('M월 D일(dd) HH:mm');
  return `${ks.format('M월 D일(dd) HH:mm')} ~ ${endText}`;
}
