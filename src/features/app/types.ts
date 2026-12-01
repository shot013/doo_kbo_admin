// 앱 지표 조회 API 응답 타입. 명세는 지라 KAN-43 댓글 "앱 지표 API 명세 v1".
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
}
