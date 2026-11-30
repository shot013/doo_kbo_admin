import { describe, expect, it } from 'vitest';
import { CATEGORY_TAG, parseScope, routeLabel } from './scope';

describe('parseScope', () => {
  it('all만 전체로, 나머지는 앱 API로 읽는다', () => {
    expect(parseScope('all')).toBe('all');
    expect(parseScope('app')).toBe('app');
    expect(parseScope(null)).toBe('app');
    expect(parseScope('etc')).toBe('app');
  });
});

describe('routeLabel', () => {
  it('(unmatched)만 없는 주소로 바꾼다', () => {
    expect(routeLabel('(unmatched)')).toBe('없는 주소 (봇 요청 등)');
    expect(routeLabel('/games')).toBe('/games');
  });
});

describe('CATEGORY_TAG', () => {
  it('분류마다 한국어 이름이 있다', () => {
    expect(CATEGORY_TAG['app-events'].text).toBe('지표 수집');
    expect(CATEGORY_TAG.unmatched.text).toBe('없는 주소');
  });
});
