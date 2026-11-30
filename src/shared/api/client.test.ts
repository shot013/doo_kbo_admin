import { afterEach, describe, expect, it, vi } from 'vitest';
import { tokenStorage } from '../auth/tokenStorage';
import { ApiError, apiRequest, buildUrl, setUnauthorizedHandler } from './client';

const base = 'https://api.example.com';

function mockFetch(status: number, body: unknown, json = true) {
  const fn = vi.fn().mockResolvedValue({
    status,
    ok: status >= 200 && status < 300,
    json: json ? () => Promise.resolve(body) : () => Promise.reject(new Error('not json')),
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => {
  vi.unstubAllGlobals();
  tokenStorage.clear();
});

describe('buildUrl', () => {
  it('경로와 쿼리를 붙이고 undefined 값은 뺀다', () => {
    expect(buildUrl(base, '/admin/server/endpoints', { range: '7d', page: 1, x: undefined })).toBe(
      'https://api.example.com/admin/server/endpoints?range=7d&page=1',
    );
  });
});

describe('apiRequest', () => {
  it('토큰이 있으면 Authorization 헤더를 보낸다', async () => {
    tokenStorage.set('abc');
    const fetchFn = mockFetch(200, { ok: true });
    await apiRequest('/admin/overview', { baseUrl: base });
    const init = fetchFn.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer abc');
  });

  it('401이면 토큰을 지우고 등록된 처리 함수를 부른다', async () => {
    tokenStorage.set('expired');
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    mockFetch(401, {});
    await expect(apiRequest('/admin/overview', { baseUrl: base })).rejects.toBeInstanceOf(ApiError);
    expect(handler).toHaveBeenCalledOnce();
    expect(tokenStorage.get()).toBeNull();
  });

  it('JSON이 아닌 오류 응답은 기본 문구를 쓴다', async () => {
    mockFetch(502, null, false);
    await expect(apiRequest('/admin/overview', { baseUrl: base })).rejects.toMatchObject({
      status: 502,
      message: '요청이 실패했어요. (502)',
    });
  });
});
