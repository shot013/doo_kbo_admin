import { describe, expect, it } from 'vitest';
import { categoryTag, parseScope, routeLabel } from './scope';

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

describe('categoryTag', () => {
  it('분류마다 한국어 이름이 있다', () => {
    expect(categoryTag('app-events').text).toBe('지표 수집');
    expect(categoryTag('unmatched').text).toBe('없는 주소');
  });

  it('모르는 분류는 받은 값 그대로 색 없이 보인다', () => {
    expect(categoryTag('health')).toEqual({ text: 'health' });
    expect(categoryTag('constructor')).toEqual({ text: 'constructor' });
  });
});
