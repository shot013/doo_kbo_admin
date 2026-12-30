// 서버 라우트(메서드 + 주소)가 어떤 기능인지 화면용 이름을 붙이는 순수 함수(KAN-144, 킥오프 3407984의 4장).
// 목록은 서버(doo_kbo_scraping_server)의 컨트롤러 라우트에 맞춘다. 서버에 라우트가 생기면 함께 고친다.
// 서버에서 라우트가 바뀌거나 없어져도 지난 기록을 조회할 수 있는 동안(최대 92일)은 옛 이름을 남겨 둔다.
import { UNMATCHED_ROUTE } from './scope';

/** "메서드 주소" → 기능 이름. 이름은 공백 포함 16자 이내(줄바꿈하지 않는다). */
export const ROUTE_FEATURES: Readonly<Record<string, string>> = {
  // 앱 API
  'GET /games': '경기 일정 조회',
  'GET /games/:id': '경기 한 건 조회',
  'GET /game-previews/:gameId': '경기 미리보기 조회',
  'GET /game-stats': '경기별 선수 기록 조회',
  'GET /game-stats/:id': '선수 기록 한 건 조회',
  'GET /game-results/recent': '최근 경기 결과 조회',
  'GET /game-summaries/:gameId': '경기 요약 조회',
  'GET /standings': '팀 순위 조회',
  'GET /teams': '팀 목록 조회',
  'GET /teams/:code': '팀 상세 조회',
  'GET /players': '선수 목록·검색',
  'GET /players/:id': '선수 상세 조회',
  'GET /records/batters': '타자 기록 순위 조회',
  'GET /records/pitchers': '투수 기록 순위 조회',
  'GET /season-stats/batters': '시즌 타자 기록 조회',
  'GET /season-stats/pitchers': '시즌 투수 기록 조회',
  'GET /player-movements': '전력 보강 현황 조회',
  'GET /app-notices/active': '앱 진입 공지 확인',
  'POST /ask-record': '기록 질문하기',
  'GET /ask-record/suggestions': '기록 질문 추천 목록 조회',
  'POST /ask-record/:answerId/feedback': '기록 질문 답변 평가',
  'GET /': '서버 응답 확인',
  'GET /examples': '예시 목록 (템플릿)',
  'GET /examples/:id': '예시 한 건 (템플릿)',
  'POST /examples': '예시 등록 (템플릿)',
  // 지표 수집
  'POST /app-events': '앱 사용 지표 수신',
  // 관리자
  'POST /admin/auth/login': '관리자 로그인',
  'GET /admin/auth/me': '로그인 상태 확인',
  'GET /admin/overview': '개요 화면',
  'GET /admin/server/endpoints': '서버 · API별 현황',
  'GET /admin/server/timeseries': '서버 · 시간대별 호출',
  'GET /admin/server/status-codes': '서버 · 상태 코드별 횟수',
  'GET /admin/server/errors': '서버 · 최근 5xx 오류',
  'GET /admin/scrape/sources': '스크래핑 · 소스별 현황',
  'GET /admin/scrape/timeseries': '스크래핑 · 시간대별 추이',
  'GET /admin/scrape/errors': '스크래핑 · 오류 목록',
  'GET /admin/scrape/status': '스크래핑 · 수집 상태',
  'GET /admin/db/queries': 'DB · 쿼리별 현황',
  'GET /admin/db/timeseries': 'DB · 쿼리 추이',
  'GET /admin/app/meta': '앱 · 버전·기기 필터',
  'GET /admin/app/starts': '앱 · 사용자 시작',
  'GET /admin/app/screens': '앱 · 페이지 진입',
  'GET /admin/app/screens/timeseries': '앱 · 페이지 진입 추이',
  'GET /admin/app/screens/referrers': '앱 · 직전 화면',
  'GET /admin/app/actions': '앱 · 유저 액션',
  'GET /admin/app/actions/timeseries': '앱 · 유저 액션 추이',
  'GET /admin/app/errors/summary': '앱 · 오류 요약',
  'GET /admin/app/errors': '앱 · 오류 목록',
  'GET /admin/app/installs': '앱 · 사용자 목록',
  'GET /admin/app/installs/:installId': '앱 · 사용자 기록 요약',
  'GET /admin/app/installs/:installId/events': '앱 · 사용자 기록',
  'GET /admin/ask-record/summary': '앱 · AI 질문 오답률',
  'GET /admin/ask-record/questions': '앱 · AI 질문 목록',
  'GET /admin/ask-record/questions/next': '앱 · 다음 AI 질문',
  'GET /admin/ask-record/questions/:id': '앱 · AI 질문 내용',
  'POST /admin/ask-record/questions/:id/grade': '앱 · AI 질문 채점',
  'GET /admin/app-notices': '앱 공지 · 목록',
  'POST /admin/app-notices': '앱 공지 · 등록',
  'POST /admin/app-notices/:id': '앱 공지 · 수정',
  'POST /admin/app-notices/:id/delete': '앱 공지 · 삭제',
  // 운영. 정해진 시각의 자동 수집은 서버 안에서 돌아 여기 잡히지 않고, 사람이 직접 돌렸을 때만 나온다.
  'POST /scrape/games': '경기 일정 수집 실행',
  'POST /scrape/game-previews': '경기 미리보기 수집 실행',
  'POST /scrape/standings': '팀 순위 수집 실행',
  'POST /scrape/season-stats': '시즌 기록 수집 실행',
  'POST /scrape/game-stats': '경기 기록 수집 실행',
  'POST /scrape/game-stats/backfill': '경기 기록 시즌 전체 재수집',
  'POST /scrape/roster': '선수 명단 수집 실행',
  'POST /scrape/player-movements': '선수 이동 수집 실행',
  'POST /scrape/play-by-play': '문자 중계 수집 실행',
  'POST /scrape/play-by-play/backfill': '문자 중계 시즌 전체 재수집',
  'GET /scrape-source-health': '수집 실행 기록 조회',
};

/** named: 이름표에 있음, unnamed: 이름표에 없음(이름을 채워야 함), unmatched: 서버에 없는 주소로 온 요청. */
export type RouteFeatureKind = 'named' | 'unnamed' | 'unmatched';

export interface RouteFeature {
  name: string;
  kind: RouteFeatureKind;
}

export function routeFeature(method: string, route: string): RouteFeature {
  if (route === UNMATCHED_ROUTE) return { name: '없는 주소', kind: 'unmatched' };
  // 서버는 OPTIONS만 빼고 받은 메서드 그대로 기록한다. HEAD는 Express가 같은 주소의 GET으로 처리한다.
  const key = `${method === 'HEAD' ? 'GET' : method} ${route}`;
  return Object.prototype.hasOwnProperty.call(ROUTE_FEATURES, key)
    ? { name: ROUTE_FEATURES[key], kind: 'named' }
    : { name: '이름 없음', kind: 'unnamed' };
}

/** 표 제목 옆 "이름 없음 N개"의 N. 받은 줄(지금 보기)만 센다. */
export function countUnnamedRoutes(items: readonly { method: string; route: string }[]): number {
  return items.filter((i) => routeFeature(i.method, i.route).kind === 'unnamed').length;
}
