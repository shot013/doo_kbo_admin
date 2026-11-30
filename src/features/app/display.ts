// 앱 지표 원본 값(라우트 이름, 이벤트 이름, 분포 수)을 화면 표시용으로 바꾸는 순수 함수.
// 이름 목록은 앱(KAN-44)이 보내는 값에 맞춘다. 목록에 없는 이름은 원본을 그대로 보인다.

const SCREEN_LABELS: Record<string, string> = {
  home: '홈(오늘 경기)',
  standings: '순위',
  records: '기록',
  teams: '팀',
  players: '선수',
  games: '일정',
  gameDetail: '경기 상세',
  gamePreview: '경기 미리보기',
  gameSummary: '경기 요약',
  myAttendance: '나의 직관',
  addAttendance: '직관 추가',
  teamDetail: '팀 상세',
  playerDetail: '선수 상세',
  settings: '설정',
};

const ACTION_LABELS: Record<string, string> = {
  bottom_tab_select: '하단 탭 선택',
  my_team_change: 'MY팀 변경',
  game_card_select: '경기 카드 선택',
  game_summary_tab_change: '경기 요약 탭 전환',
  attendance_check: '직관 체크',
  attendance_uncheck: '직관 해제',
  record_category_change: '기록 카테고리 전환',
  player_search: '선수 검색',
};

export function screenLabel(name: string | null | undefined): string {
  if (!name) return '(첫 화면)';
  return SCREEN_LABELS[name] ?? name;
}

export function actionLabel(name: string): string {
  return ACTION_LABELS[name] ?? name;
}

export interface ShareItem {
  label: string;
  percent: number;
}

/** 값 목록을 전체 대비 백분율(정수)로 바꾸고 많은 순으로 상위 limit개를 남긴다. 나머지는 "기타"로 묶는다. */
export function toShares<T>(
  rows: T[],
  labelOf: (r: T) => string,
  valueOf: (r: T) => number,
  limit = 5,
): ShareItem[] {
  const total = rows.reduce((s, r) => s + valueOf(r), 0);
  if (total === 0) return [];
  const sorted = [...rows].sort((a, b) => valueOf(b) - valueOf(a));
  const head = sorted.slice(0, limit);
  const rest = sorted.slice(limit).reduce((s, r) => s + valueOf(r), 0);
  const items = head.map((r) => ({
    label: labelOf(r),
    percent: Math.round((valueOf(r) / total) * 100),
  }));
  if (rest > 0) items.push({ label: '기타', percent: Math.round((rest / total) * 100) });
  return items;
}

/** 오류 유형 태그 색: 처리되지 않은 예외는 빨강, API 오류 등은 주황. */
export function errorTypeColor(name: string): 'error' | 'warning' {
  return /UNHANDLED|CRASH|EXCEPTION/i.test(name) ? 'error' : 'warning';
}
