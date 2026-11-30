import { describe, expect, it } from 'vitest';
import { ApiError } from '../shared/api/client';
import { loginErrorMessage } from './auth/loginError';
import { summarizeSources } from './scrape/summary';
import { statusGroup } from './server/statusGroup';

describe('화면 가공 함수', () => {
  it('로그인 오류 문구', () => {
    expect(loginErrorMessage(new ApiError(429, ''))).toContain('10분');
    expect(loginErrorMessage(new Error('x'))).toContain('다시 시도');
  });
  it('상태 코드 묶음', () => {
    expect(statusGroup(404)).toBe('4xx');
    expect(statusGroup(502)).toBe('5xx');
  });
  it('스크래핑 합계는 실행 횟수로 가중 평균한다', () => {
    const base = {
      failureCount: 0,
      maxMs: 0,
      itemsScraped: 1,
      lastRunAt: null,
      lastStatus: null,
      successRate: null,
    };
    const s = summarizeSources([
      { ...base, sourceName: 'a', runCount: 3, successCount: 3, avgMs: 100 },
      { ...base, sourceName: 'b', runCount: 1, successCount: 0, avgMs: 500 },
    ]);
    expect(s).toEqual({ runCount: 4, successRate: 0.75, avgMs: 200, itemsScraped: 2 });
  });
  it('실행이 없으면 비율은 null', () => {
    expect(summarizeSources([]).successRate).toBeNull();
  });
});
