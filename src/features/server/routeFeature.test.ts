import { describe, expect, it } from 'vitest';
import { ROUTE_FEATURES, countUnnamedRoutes, routeFeature } from './routeFeature';

describe('routeFeature', () => {
  it('메서드와 주소로 기능 이름을 찾는다', () => {
    expect(routeFeature('GET', '/game-summaries/:gameId')).toEqual({
      name: '경기 요약 조회',
      kind: 'named',
    });
    expect(routeFeature('GET', '/')).toEqual({ name: '서버 응답 확인', kind: 'named' });
    expect(routeFeature('POST', '/scrape/play-by-play/backfill').name).toBe(
      '문자 중계 시즌 전체 재수집',
    );
  });

  it('기록 질문 라우트 세 개에 이름이 있다', () => {
    expect(routeFeature('POST', '/ask-record').name).toBe('기록 질문하기');
    expect(routeFeature('GET', '/ask-record/suggestions').name).toBe('기록 질문 추천 목록 조회');
    expect(routeFeature('POST', '/ask-record/:answerId/feedback').name).toBe('기록 질문 답변 평가');
  });

  it('AI 질문 채점 라우트에 이름이 있다', () => {
    expect(routeFeature('GET', '/admin/ask-record/questions').name).toBe('앱 · AI 질문 목록');
    expect(routeFeature('POST', '/admin/ask-record/questions/:id/grade').name).toBe(
      '앱 · AI 질문 채점',
    );
  });

  it('주소가 같아도 메서드가 다르면 다른 이름이다', () => {
    expect(routeFeature('GET', '/admin/app-notices').name).toBe('앱 공지 · 목록');
    expect(routeFeature('POST', '/admin/app-notices').name).toBe('앱 공지 · 등록');
    expect(routeFeature('GET', '/examples').name).toBe('예시 목록 (템플릿)');
    expect(routeFeature('POST', '/examples').name).toBe('예시 등록 (템플릿)');
  });

  it('HEAD는 같은 주소의 GET과 같은 이름이다', () => {
    expect(routeFeature('HEAD', '/')).toEqual(routeFeature('GET', '/'));
    expect(routeFeature('HEAD', '/games')).toEqual({ name: '경기 일정 조회', kind: 'named' });
  });

  it('서버에 없는 주소로 온 요청은 메서드와 상관없이 없는 주소다', () => {
    expect(routeFeature('GET', '(unmatched)')).toEqual({ name: '없는 주소', kind: 'unmatched' });
    expect(routeFeature('POST', '(unmatched)').kind).toBe('unmatched');
  });

  it('이름표에 없는 라우트와 메서드는 이름 없음이다', () => {
    expect(routeFeature('GET', '/lineups/:gameId')).toEqual({ name: '이름 없음', kind: 'unnamed' });
    expect(routeFeature('POST', '/games').kind).toBe('unnamed');
    expect(routeFeature('DELETE', '/admin/app-notices/:id').kind).toBe('unnamed');
    // 객체 기본 속성 이름이 이름표 값으로 잡히지 않는다.
    expect(routeFeature('GET', 'constructor').kind).toBe('unnamed');
    expect(routeFeature('toString', '').kind).toBe('unnamed');
  });
});

describe('ROUTE_FEATURES', () => {
  it('서버 컨트롤러 라우트 71개(앱 25, 지표 수집 1, 관리자 34, 운영 11)를 모두 담는다', () => {
    const keys = Object.keys(ROUTE_FEATURES);
    expect(keys).toHaveLength(71);
    expect(keys.filter((k) => k.includes(' /admin')).length).toBe(34);
    expect(
      keys.filter((k) => k.includes(' /scrape/') || k.endsWith(' /scrape-source-health')).length,
    ).toBe(11);
  });

  it('키는 "메서드 /주소" 꼴이고 이름은 16자 이내다', () => {
    for (const [key, name] of Object.entries(ROUTE_FEATURES)) {
      expect(key).toMatch(/^(GET|POST) \/[\w\-/:]*$/);
      expect(name.length).toBeLessThanOrEqual(16);
    }
  });
});

describe('countUnnamedRoutes', () => {
  it('이름표에 없는 줄만 센다(없는 주소와 HEAD는 세지 않는다)', () => {
    expect(
      countUnnamedRoutes([
        { method: 'GET', route: '/games' },
        { method: 'HEAD', route: '/' },
        { method: 'GET', route: '(unmatched)' },
        { method: 'GET', route: '/lineups/:gameId' },
        { method: 'GET', route: '/v2/games/:id/lineups' },
      ]),
    ).toBe(2);
    expect(countUnnamedRoutes([])).toBe(0);
  });
});
