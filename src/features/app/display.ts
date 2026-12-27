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
  askRecord: '기록 질문',
  example: '예시 화면 (템플릿)',
};

const ACTION_LABELS: Record<string, string> = {
  attendance_check: '직관 체크',
  attendance_uncheck: '직관 해제',
  favorite_team_set: 'MY팀 설정',
  favorite_team_clear: 'MY팀 해제',
  entry_notice_shown: '진입 공지 노출',
  entry_notice_confirm: '진입 공지 확인',
  home_card_tap: '홈 카드 누름',
  ask_submit: '기록 질문 보냄',
  ask_answered: '기록 질문 답변 받음',
  ask_failed: '기록 질문 실패',
  ask_feedback: '기록 질문 답변 평가',
};

/** 기록과 함께 온 값 하나의 이름과, 정해진 값의 이름. values가 없으면 값은 원본(번호, 주소 등)이다. */
interface ParamLabel {
  label: string;
  values?: Record<string, string>;
}

const TEAM: ParamLabel = {
  label: '팀',
  values: {
    KT: 'KT',
    SS: '삼성',
    LG: 'LG',
    HT: 'KIA',
    OB: '두산',
    HH: '한화',
    NC: 'NC',
    LT: '롯데',
    SK: 'SSG',
    WO: '키움',
  },
};

const ATTENDANCE_PARAMS: Record<string, ParamLabel> = {
  gameId: { label: '경기' },
  source: {
    label: '누른 곳',
    values: {
      summary: '경기 요약',
      add_screen: '직관 추가',
      list: '나의 직관',
      home: '홈',
    },
  },
};

const NOTICE_PARAMS: Record<string, ParamLabel> = {
  noticeId: { label: '공지 번호' },
  noticeType: {
    label: '종류',
    values: { maintenance: '점검', force_update: '강제 업데이트', etc: '그 외' },
  },
};

const ASK_RESULT: ParamLabel = {
  label: '결과',
  values: {
    answered: '답변 완료',
    out_of_scope: '답할 수 없는 질문',
    no_record: '맞는 기록 없음',
  },
};

/** 기록 이름(액션, 오류) → 함께 온 값의 이름표. 같은 source라도 액션마다 뜻이 달라 이름별로 둔다. */
const PARAM_LABELS: Record<string, Record<string, ParamLabel>> = {
  attendance_check: ATTENDANCE_PARAMS,
  attendance_uncheck: ATTENDANCE_PARAMS,
  favorite_team_set: { teamCode: TEAM },
  entry_notice_shown: NOTICE_PARAMS,
  entry_notice_confirm: NOTICE_PARAMS,
  home_card_tap: {
    card: {
      label: '카드',
      values: {
        today_game: '오늘 경기',
        other_games: '다른 경기',
        recent_result: '최근 경기',
        my_team: 'MY팀',
        pick_team: 'MY팀 고르기',
        attendance: '나의 직관',
        attendance_add: '직관 기록하기',
        season_leaders: '시즌 1위',
        team_review: '시즌 결산',
        stove_league: '전력 보강 현황',
        opening_schedule: '개막전 다른 경기',
      },
    },
  },
  ask_submit: {
    source: {
      label: '방법',
      values: { typed: '직접 입력', suggestion: '추천 질문', retry: '다시 시도' },
    },
  },
  ask_answered: { result: ASK_RESULT },
  ask_failed: {
    reason: {
      label: '이유',
      values: {
        offline: '인터넷 연결 없음',
        error: '답변 오류',
        install_daily: '사용자 하루 횟수 초과',
        global_daily: '전체 하루 횟수 초과',
        ip_minute: '1분 횟수 초과',
      },
    },
  },
  ask_feedback: {
    rating: { label: '평가', values: { good: '도움 됐어요', bad: '이상해요' } },
    result: ASK_RESULT,
  },
  api_error: { path: { label: '주소' } },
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

/** 이름표의 값. 원본 이름이 객체의 기본 속성(constructor 등)과 겹쳐도 없는 것으로 본다. */
function own<T>(table: Record<string, T> | undefined, key: string): T | undefined {
  return table && Object.prototype.hasOwnProperty.call(table, key) ? table[key] : undefined;
}

/** 기록(액션, 오류)과 함께 온 값의 이름과 값을 화면용으로. 이름표에 없으면 원본을 그대로 보인다. */
export function paramLabel(
  eventName: string | null,
  key: string,
  value: string,
): { label: string; text: string } {
  const param = own(own(PARAM_LABELS, eventName ?? ''), key);
  return { label: param?.label ?? key, text: own(param?.values, value) ?? value };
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
