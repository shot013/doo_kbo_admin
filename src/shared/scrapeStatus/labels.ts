import { formatKst } from '../format/format';
import type { ScrapeStatusItem, ScrapeStatusResponse } from './types';

const SOURCES: Record<string, { label: string; inSeason: string; offSeason: string }> = {
  'kbo-schedule': {
    label: '경기 일정',
    inSeason: '17시~1시 매시간',
    offSeason: '비시즌 매일 17시',
  },
  'kbo-team-rank': { label: '팀 순위', inSeason: '17시~1시 매시간', offSeason: '비시즌 매일 17시' },
  'kbo-season-stats': {
    label: '선수 시즌 기록',
    inSeason: '17시~1시 매시간',
    offSeason: '비시즌 매일 17시',
  },
  'kbo-game-preview': { label: '경기 프리뷰', inSeason: '매일 9시', offSeason: '매일 9시' },
  'kbo-player-roster': { label: '선수 명단', inSeason: '매일 18시', offSeason: '매일 18시' },
  'kbo-player-movements': {
    label: '선수 이동',
    inSeason: '9시 30분~21시 30분 매시간',
    offSeason: '9시 30분~21시 30분 매시간',
  },
  'naver-box-score': {
    label: '박스스코어',
    inSeason: '경기 중 매시간',
    offSeason: '경기 중 매시간',
  },
  'naver-play-by-play': {
    label: '문자중계',
    inSeason: '경기 끝난 뒤 매시간',
    offSeason: '경기 끝난 뒤 매시간',
  },
  'naver-box-score-backfill': { label: '박스스코어 보충', inSeason: '수동', offSeason: '수동' },
  'naver-play-by-play-backfill': { label: '문자중계 보충', inSeason: '수동', offSeason: '수동' },
};

/** 서버 내부 소스 이름을 화면용 한국어 이름으로. 모르는 이름은 그대로 보인다. */
export function sourceLabel(sourceName: string): string {
  return SOURCES[sourceName]?.label ?? sourceName;
}

export function cycleLabel(item: ScrapeStatusItem, inSeason: boolean): string {
  const s = SOURCES[item.sourceName];
  if (s) return inSeason ? s.inSeason : s.offSeason;
  if (item.schedule === 'MANUAL') return '수동';
  if (item.schedule === 'GAME_DAY') return '경기 있는 날';
  return '-';
}

export type StateTone = 'error' | 'success' | 'default';

export function stateTag(item: ScrapeStatusItem): { tone: StateTone; text: string } {
  switch (item.state) {
    case 'STALLED':
      return { tone: 'error', text: '멈춤' };
    case 'FAILING':
      return { tone: 'error', text: `${Math.max(1, item.consecutiveFailures)}회 연속 실패` };
    case 'OK':
      return { tone: 'success', text: '정상' };
    case 'IDLE':
      return { tone: 'default', text: '쉬는 중 · 오늘 경기 없음' };
    case 'MANUAL':
      return { tone: 'default', text: '수동 실행' };
    default:
      return { tone: 'default', text: String(item.state) };
  }
}

/** 멈춤·연속 실패의 이유 한 줄. 문제가 아니면 null. */
export function problemReason(item: ScrapeStatusItem): string | null {
  if (item.state === 'STALLED')
    return item.expectedAt
      ? `${formatKst(item.expectedAt)} 회차가 돌지 않았어요`
      : '예정 회차가 돌지 않았어요';
  if (item.state === 'FAILING')
    return item.lastSuccessAt
      ? `마지막 성공 ${formatKst(item.lastSuccessAt)}`
      : '성공한 기록이 없어요';
  return null;
}

export const isProblem = (item: ScrapeStatusItem) =>
  item.state === 'STALLED' || item.state === 'FAILING';

const ORDER: Record<string, number> = { STALLED: 0, FAILING: 1, OK: 2, IDLE: 3, MANUAL: 4 };

/** 문제 있는 소스를 위로. 같은 상태끼리는 서버 순서를 지킨다. */
export function sortByProblem(items: ScrapeStatusItem[]): ScrapeStatusItem[] {
  return [...items].sort((a, b) => (ORDER[a.state] ?? 5) - (ORDER[b.state] ?? 5));
}

export function alertTitle(problemCount: number): string {
  return problemCount > 0
    ? `스크래핑 ${problemCount}개가 예정대로 돌지 않아요`
    : '스크래핑이 모두 예정대로 돌고 있어요';
}

export function okDescription(d: ScrapeStatusResponse): string {
  const season = d.inSeason
    ? '시즌 중이라 일정·순위·시즌 기록은 17시부터 1시까지 매시간 돌아요.'
    : '비시즌이라 일정·순위·시즌 기록은 하루 한 번(17시) 돌아요.';
  return `${season} 기준 ${formatKst(d.checkedAt)}`;
}
