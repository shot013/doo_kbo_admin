// 앱 지표 조회 API 응답 타입. 명세는 지라 KAN-43 댓글 "앱 지표 API 명세 v1",
// 사용자 기록(설치 id) 조회는 KAN-134 댓글.
import type { Interval, RangeQuery } from '../../shared/api/types';

/** 모든 앱 지표 API가 받는 선택 필터. */
export interface AppFilter {
  appVersion?: string;
  platform?: string;
}

export type AppQuery = RangeQuery & AppFilter;

export interface AppMeta {
  collectionStartedAt: string | null;
  appVersions: string[];
  platforms: string[];
}

export interface AppStarts {
  from: string;
  to: string;
  interval: Interval;
  totals: {
    startCount: number;
    userCount: number;
    newInstallCount: number;
    avgDailyUserCount: number | null;
  };
  items: { time: string; startCount: number; userCount: number; newInstallCount: number }[];
  versions: { appVersion: string; userCount: number }[];
  osVersions: { platform: string; osVersion: string | null; userCount: number }[];
}

export interface ScreenStat {
  name: string;
  viewCount: number;
}

export interface AppScreens {
  from: string;
  to: string;
  items: ScreenStat[];
}

export interface ScreenReferrers {
  name: string;
  items: { previousRoute: string | null; count: number }[];
}

export interface ActionStat {
  name: string;
  count: number;
}

export interface AppActions {
  from: string;
  to: string;
  items: ActionStat[];
}

export interface ActionTimeseries {
  interval: Interval;
  items: { time: string; name: string; count: number }[];
}

export interface AppErrorSummary {
  from: string;
  to: string;
  totals: { errorCount: number; userCount: number };
  byType: { name: string; count: number }[];
  byScreen: { route: string | null; count: number }[];
  byVersion: { appVersion: string; count: number }[];
}

export interface AppError {
  id: number;
  occurredAt: string;
  name: string;
  route: string | null;
  appVersion: string;
  platform: string;
  osVersion: string | null;
  message: string | null;
  params: Record<string, unknown> | null;
  /** 오류를 보낸 설치. 설치 id가 없던 옛 기록은 null. */
  installId: string | null;
}

/** 사용자 목록 한 줄. 사용자 1명 = 설치 1개. */
export interface AppInstall {
  installId: string;
  /** 처음 본 날, 한국 날짜 YYYY-MM-DD. */
  firstSeenDate: string;
  /** 조회 기간과 상관없는 마지막 사용 시각. 원본(90일)이 지워졌으면 null이고 lastUsedDate만 있다. */
  lastUsedAt: string | null;
  lastUsedDate: string;
  /** 조회 기간 안에 사용한 날 수. */
  activeDays: number;
  appVersion: string;
  platform: string;
  osVersion: string | null;
}

/** 한 설치의 요약. 조회 기간과 필터를 적용하지 않는다. */
export interface AppInstallSummary {
  installId: string;
  firstSeenDate: string;
  lastUsedAt: string | null;
  lastUsedDate: string;
  appVersion: string;
  platform: string;
  osVersion: string | null;
  /** 전체 기간에 사용한 날 수. */
  activeDays: number;
  /** 최근 90일 실행 수. */
  sessionCount: number;
  /** 최근 90일 오류 수. */
  errorCount: number;
}

export type AppEventType = 'start' | 'screen' | 'action' | 'error';

export interface AppInstallEvent {
  id: number;
  occurredAt: string;
  type: AppEventType;
  name: string | null;
  route: string | null;
  previousRoute: string | null;
  message: string | null;
  params: Record<string, unknown> | null;
  sessionId: string;
  appVersion: string;
  platform: string;
  osVersion: string | null;
}

/** 한 설치의 기록 한 묶음. items는 항상 최신순이다. */
export interface AppInstallEvents {
  installId: string;
  items: AppInstallEvent[];
  hasOlder: boolean;
  hasNewer: boolean;
  /** around로 찾은 기록 id. around가 없거나 찾지 못했으면(90일이 지나 지워짐 등) null이고 최신 묶음을 준다. */
  anchorId: number | null;
}

/** 기록을 이어 읽는 기준. 하나만 준다. 없으면 최신 기록부터. */
export interface AppInstallEventCursor {
  /** 이 기록보다 오래된 기록. */
  before?: number;
  /** 이 기록보다 새 기록 중 가까운 것. */
  after?: number;
  /** 이 기록이 보이는 자리(최신 묶음 안이면 최신 묶음). */
  around?: number;
}
