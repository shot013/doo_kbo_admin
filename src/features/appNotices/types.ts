// 앱 공지 관리자 API 타입. 명세는 지라 KAN-100 댓글 "API 명세 v1".
// 응답의 공지 객체는 개요 경고와 같이 쓰므로 shared/appNotices/types.ts에 있다.
export type {
  AppNotice,
  AppNoticeStatus,
  AppNoticeType,
  AppNoticesResponse,
} from '../../shared/appNotices/types';
import type { AppNoticeType } from '../../shared/appNotices/types';

/** POST /admin/app-notices(등록)와 POST /admin/app-notices/:id(수정, 보낸 필드만 바뀜)의 본문. */
export interface AppNoticeInput {
  type: AppNoticeType;
  title: string;
  message: string;
  enabled: boolean;
  startsAt: string | null;
  endsAt: string | null;
  minVersion: string | null;
}

export interface AppNoticeDeleteResponse {
  id: number;
  deleted: true;
}

/** 최소 버전 경고에 쓰는 앱 지표 메타(GET /admin/app/meta, 지라 KAN-43 명세)의 필요한 부분. */
export interface AppVersionsMeta {
  appVersions: string[];
}
