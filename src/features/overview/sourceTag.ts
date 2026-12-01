import type { RecentError } from './types';

const SOURCE_TAG: Record<RecentError['source'], { color: string; text: string }> = {
  server: { color: 'red', text: '서버' },
  scrape: { color: 'orange', text: '스크래핑' },
  app: { color: 'blue', text: '앱' },
};

/** 최근 오류의 영역 태그. 화면이 모르는 영역이 오면 받은 값 그대로 회색 태그로 보인다. */
export function sourceTag(source: string): { color?: string; text: string } {
  return Object.prototype.hasOwnProperty.call(SOURCE_TAG, source)
    ? SOURCE_TAG[source as RecentError['source']]
    : { text: source };
}
