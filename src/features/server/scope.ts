import type { ApiCategory, ApiScope } from './types';

/** 주소 `?scope=` 값을 읽는다. 모르는 값이나 없으면 기본 보기(앱 API). */
export function parseScope(value: string | null): ApiScope {
  return value === 'all' ? 'all' : 'app';
}

const CATEGORY_TAG: Record<ApiCategory, { text: string; color?: string }> = {
  app: { text: '앱', color: 'green' },
  'app-events': { text: '지표 수집', color: 'cyan' },
  admin: { text: '관리자' },
  ops: { text: '운영', color: 'gold' },
  unmatched: { text: '없는 주소' },
};

/**
 * 분류 태그의 글자와 색. 서버가 먼저 배포되므로 화면이 모르는 분류가 올 수 있다.
 * 그때는 받은 값을 그대로 회색 태그로 보인다.
 */
export function categoryTag(category: string): { text: string; color?: string } {
  return Object.prototype.hasOwnProperty.call(CATEGORY_TAG, category)
    ? CATEGORY_TAG[category as ApiCategory]
    : { text: category };
}

export const UNMATCHED_ROUTE = '(unmatched)';

/** 서버가 라우트를 못 찾은 요청은 `(unmatched)`로 온다. 화면에는 사람이 읽는 이름으로 보인다. */
export function routeLabel(route: string): string {
  return route === UNMATCHED_ROUTE ? '없는 주소 (봇 요청 등)' : route;
}
