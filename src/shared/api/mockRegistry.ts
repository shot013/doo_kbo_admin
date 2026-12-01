// VITE_USE_MOCK=true일 때 서버 대신 응답할 함수를 경로별로 등록한다. 각 기능의 mock.ts가 등록하고,
// src/mocks.ts가 모두 불러온다. 운영 빌드(VITE_USE_MOCK 미설정)에서는 src/mocks.ts를 불러오지 않는다.
// 경로에 `:id` 같은 자리 표시를 쓰면 그 부분이 params로 넘어간다.

export type MockQuery = Record<string, string | number | undefined>;
export type MockParams = Record<string, string>;
export type MockHandler = (query: MockQuery, body: unknown, params: MockParams) => unknown;

const handlers = new Map<string, MockHandler>();

export function registerMocks(map: Record<string, MockHandler>): void {
  Object.entries(map).forEach(([path, handler]) => handlers.set(path, handler));
}

/** 등록 경로 패턴(`/a/:id/b`)이 실제 경로와 맞으면 자리 표시 값을, 아니면 null을 준다. */
export function matchPath(pattern: string, path: string): MockParams | null {
  const p = pattern.split('/');
  const a = path.split('/');
  if (p.length !== a.length) return null;
  const params: MockParams = {};
  for (let i = 0; i < p.length; i += 1) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(a[i]);
    else if (p[i] !== a[i]) return null;
  }
  return params;
}

export function findMock(path: string): { handler: MockHandler; params: MockParams } | undefined {
  const exact = handlers.get(path);
  if (exact) return { handler: exact, params: {} };
  for (const [pattern, handler] of handlers) {
    if (!pattern.includes(':')) continue;
    const params = matchPath(pattern, path);
    if (params) return { handler, params };
  }
  return undefined;
}
