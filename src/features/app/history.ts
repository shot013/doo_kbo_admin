// 사용자 기록(설치 id) 표시용 순수 함수: 실행별 묶음, 줄 내용, 목록의 표시 규칙.
// 화면 규칙의 원본은 디자인 예상도 figma-sample/install-history-workflow/design/README.md(KAN-133).
import dayjs from 'dayjs';
import { formatKst, KST } from '../../shared/format/format';
import { actionLabel, errorLabel, paramLabel, screenLabel } from './display';
import type { AppInstallEvent } from './types';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
/** 함께 온 값은 이 길이를 넘으면 줄이고 전체 값을 따로 둔다. */
const PARAM_MAX = 20;
/** 오류 줄의 함께 온 값 중 내용과 겹쳐 보이지 않는 것. */
const ERROR_PARAM_SKIP = ['message', 'statusCode'];

/** 기록 창을 무엇으로 열었는지. focusEventId는 오류 탭에서 누른 오류의 기록 id다. */
export interface OpenedHistory {
  installId: string;
  focusEventId?: number;
}

/** 설치 id 앞 8자리. 화면에서 사용자를 가리키는 이름이다. */
export function shortId(installId: string): string {
  return installId.slice(0, 8);
}

/** 한국 날짜 YYYY-MM-DD. */
export function kstDay(iso: string): string {
  return dayjs(iso).tz(KST).format('YYYY-MM-DD');
}

/** 날짜 줄 "12/15 (화)". */
export function dayLine(iso: string): string {
  return `${formatKst(iso, 'MM/DD')} (${WEEKDAYS[dayjs(iso).tz(KST).day()]})`;
}

/** 처음 본 날이 조회 기간 첫날(한국 날짜) 이후면 새 설치다. */
export function isNewInstall(firstSeenDate: string, periodFrom: string): boolean {
  return firstSeenDate >= kstDay(periodFrom);
}

export interface SessionGroup {
  sessionId: string;
  appVersion: string;
  /** 최신순. */
  events: AppInstallEvent[];
  /** 묶음 머리의 종류: 시작 시각을 앎 / 첫 기록까지 왔는데 시작 기록 없음 / 시작 기록을 아직 못 불러옴. */
  head: 'started' | 'noStart' | 'notLoaded';
  /** 아직 안 불러온 기록으로 이어져 기록 수에 "이상"을 붙인다. */
  partial: boolean;
  /** 날짜가 둘 이상에 걸친 실행이라 날짜 줄을 넣는다. */
  multiDay: boolean;
}

/**
 * 최신순 기록을 실행(sessionId)이 이어지는 구간별로 묶는다.
 * hasOlder, hasNewer는 불러온 범위 밖에 기록이 더 있는지다. 맨 끝 묶음만 잘릴 수 있다.
 */
export function groupBySession(
  events: AppInstallEvent[],
  hasOlder: boolean,
  hasNewer: boolean,
): SessionGroup[] {
  const runs: AppInstallEvent[][] = [];
  for (const e of events) {
    const last = runs[runs.length - 1];
    if (last && last[0].sessionId === e.sessionId) last.push(e);
    else runs.push([e]);
  }
  return runs.map((run, i) => {
    const oldest = run[run.length - 1];
    const cutOlder = i === runs.length - 1 && hasOlder && oldest.type !== 'start';
    const cutNewer = i === 0 && hasNewer;
    return {
      sessionId: run[0].sessionId,
      appVersion: run[0].appVersion,
      events: run,
      head: cutOlder ? 'notLoaded' : oldest.type === 'start' ? 'started' : 'noStart',
      partial: cutOlder || cutNewer,
      multiDay: kstDay(run[0].occurredAt) !== kstDay(oldest.occurredAt),
    };
  });
}

/** 실행 묶음의 i번째 기록 위에 날짜 줄을 넣을지. 여러 날에 걸친 실행에서 날짜가 바뀌는 자리(첫 줄 포함)다. */
export function startsNewDay(g: SessionGroup, i: number): boolean {
  if (!g.multiDay) return false;
  const prev = g.events[i - 1];
  return !prev || kstDay(prev.occurredAt) !== kstDay(g.events[i].occurredAt);
}

/** 묶음 머리 왼쪽 글. strong은 굵게, rest는 흐리게 보인다. */
export function sessionTitle(g: SessionGroup): { strong: string; rest?: string } {
  const oldest = g.events[g.events.length - 1];
  if (g.head === 'notLoaded') return { strong: '실행', rest: '시작 시각은 이전 기록에 있어요' };
  if (g.head === 'noStart')
    return { strong: `${formatKst(oldest.occurredAt)}부터`, rest: '시작 기록 없음' };
  return { strong: `${formatKst(oldest.occurredAt)} 실행` };
}

/** 묶음 머리 오른쪽 글 "2.3.1 · 기록 9개(이상)". */
export function sessionMeta(g: SessionGroup): string {
  return `${g.appVersion} · 기록 ${g.events.length.toLocaleString('ko-KR')}개${g.partial ? ' 이상' : ''}`;
}

export interface ParamItem {
  /** 앱이 보낸 원본 이름. */
  key: string;
  /** 화면에 보이는 이름. */
  label: string;
  /** 화면에 보이는 값. 길면 줄인 값. */
  text: string;
  /** 줄였을 때만 있는 전체 값. */
  full?: string;
}

/** 기록 name과 함께 온 값을 "이름: 값" 목록으로. 긴 값은 줄이고 전체 값을 따로 준다. */
export function paramItems(
  name: string | null,
  params: Record<string, unknown> | null,
  skip: string[] = [],
): ParamItem[] {
  if (!params) return [];
  return Object.entries(params)
    .filter(([k, v]) => !skip.includes(k) && v !== null && v !== undefined)
    .map(([key, v]) => {
      const raw = typeof v === 'string' ? v : JSON.stringify(v);
      const { label, text } = paramLabel(name, key, raw);
      return text.length > PARAM_MAX
        ? { key, label, text: `${text.slice(0, PARAM_MAX)}…`, full: text }
        : { key, label, text };
    });
}

/** 기록 한 줄의 내용. main은 보통 글씨, sub는 흐린 글씨, params는 함께 온 값. */
export interface EventLine {
  main: string;
  sub?: string;
  params: ParamItem[];
}

export function eventLine(e: AppInstallEvent): EventLine {
  if (e.type === 'start') return { main: '앱 시작', params: [] };
  if (e.type === 'screen') {
    return {
      main: screenLabel(e.route ?? e.name),
      sub: e.previousRoute ? `← ${screenLabel(e.previousRoute)}` : '· 첫 화면',
      params: [],
    };
  }
  if (e.type === 'action')
    return { main: actionLabel(e.name ?? '-'), params: paramItems(e.name, e.params) };
  const where = e.route ? `${screenLabel(e.route)} 화면` : '화면 정보 없음';
  return {
    main: `${errorLabel(e.name ?? '-')} · ${where} · ${e.message ?? '-'}`,
    params: paramItems(e.name, e.params, ERROR_PARAM_SKIP),
  };
}

/** 불러온 묶음들을 하나의 최신순 목록으로. 늦게 도착한 기록 등으로 겹친 id는 한 번만 둔다. */
export function flattenPages(pages: { items: AppInstallEvent[] }[]): AppInstallEvent[] {
  const seen = new Set<number>();
  const out: AppInstallEvent[] = [];
  for (const p of pages)
    for (const e of p.items) {
      if (seen.has(e.id)) continue;
      seen.add(e.id);
      out.push(e);
    }
  return out;
}
