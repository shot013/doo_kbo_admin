// GET /admin/scrape/status 응답. 명세는 지라 KAN-94 댓글(기획안 KAN-90 초안 기준).
// 개요와 스크래핑 화면이 함께 쓰므로 기능 폴더가 아니라 shared에 둔다.

export type ScrapeSchedule = 'SCHEDULED' | 'GAME_DAY' | 'MANUAL';
export type ScrapeState = 'OK' | 'STALLED' | 'FAILING' | 'IDLE' | 'MANUAL';

export interface ScrapeStatusItem {
  sourceName: string;
  schedule: ScrapeSchedule;
  state: ScrapeState;
  lastRunAt: string | null;
  lastStatus: string | null;
  lastSuccessAt: string | null;
  consecutiveFailures: number;
  /** 가장 최근에 돌았어야 하는 회차. 멈춤이면 이 회차가 빠졌다는 뜻. */
  expectedAt: string | null;
  nextExpectedAt: string | null;
}

export interface ScrapeStatusResponse {
  checkedAt: string;
  inSeason: boolean;
  items: ScrapeStatusItem[];
}
