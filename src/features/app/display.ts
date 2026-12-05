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
  playerMovements: '전력 보강 현황',
};

const ACTION_LABELS: Record<string, string> = {
  attendance_check: '직관 체크',
  attendance_uncheck: '직관 해제',
  favorite_team_set: 'MY팀 설정',
  favorite_team_clear: 'MY팀 해제',
  entry_notice_shown: '진입 공지 노출',
  entry_notice_confirm: '진입 공지 확인',
  home_card_tap: '홈 카드 누름',
};

const ERROR_LABELS: Record<string, string> = {
  api_error: 'API 오류',
  flutter_error: '화면 오류',
  uncaught_error: '처리되지 않은 오류',
};

export function screenLabel(name: string | null | undefined): string {
  if (!name) return '(첫 화면)';
  return SCREEN_LABELS[name] ?? name;
}

/** 오류가 난 화면. 화면 정보가 없는 오류를 "첫 화면"에서 난 것처럼 보이지 않게 따로 둔다. */
export function errorScreenLabel(route: string | null): string {
  return route ? screenLabel(route) : '정보 없음';
}

export function platformLabel(platform: string): string {
  if (platform === 'ios') return 'iOS';
  if (platform === 'android') return 'Android';
  return platform;
}

/** 플랫폼과 OS 버전. 서버는 OS 버전을 비워 보낼 수 있다. */
export function osLabel(platform: string, osVersion: string | null): string {
  return `${platformLabel(platform)} ${osVersion ?? '(버전 정보 없음)'}`;
}

export function actionLabel(name: string): string {
  return ACTION_LABELS[name] ?? name;
}

export function errorLabel(name: string): string {
  return ERROR_LABELS[name] ?? name;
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

/** 오류 유형 태그 색: 앱 코드 오류(flutter_error, uncaught_error)는 빨강, API 오류 등은 주황. */
export function errorTypeColor(name: string): 'error' | 'warning' {
  return name === 'api_error' ? 'warning' : 'error';
}

/** 목록 값의 합계. 기간에 기록이 없으면 0이다. */
export function totalCount<T>(rows: T[], valueOf: (r: T) => number): number {
  return rows.reduce((s, r) => s + valueOf(r), 0);
}
