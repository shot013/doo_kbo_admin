// 진입 차단 공지 관리자 API 응답 타입. 명세는 지라 KAN-100 댓글 "API 명세 v1"과 v2(목록 페이징).
import type { Paginated } from '../api/types';

// 앱 공지 화면과 개요 경고가 같이 쓰므로 shared에 둔다.

export type AppNoticeType = 'maintenance' | 'force_update' | 'etc';

/** 서버가 지금 시각으로 계산한 상태. ended > off > scheduled > active 순서로 정한다. */
export type AppNoticeStatus = 'active' | 'scheduled' | 'off' | 'ended';

export interface AppNotice {
  id: number;
  type: AppNoticeType;
  title: string;
  message: string;
  enabled: boolean;
  startsAt: string | null;
  endsAt: string | null;
  /** 강제 업데이트일 때만 값이 있다. */
  minVersion: string | null;
  status: AppNoticeStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AppNoticesResponse extends Paginated<AppNotice> {
  serverTime: string;
}
