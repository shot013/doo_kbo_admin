// VITE_USE_MOCK=true일 때 서버 대신 응답할 함수를 경로별로 등록한다. 각 기능의 mock.ts가 등록하고,
// src/mocks.ts가 모두 불러온다. 운영 빌드(VITE_USE_MOCK 미설정)에서는 src/mocks.ts를 불러오지 않는다.

export type MockQuery = Record<string, string | number | undefined>;
export type MockHandler = (query: MockQuery, body: unknown) => unknown;

const handlers = new Map<string, MockHandler>();

export function registerMocks(map: Record<string, MockHandler>): void {
  Object.entries(map).forEach(([path, handler]) => handlers.set(path, handler));
}

export function findMock(path: string): MockHandler | undefined {
  return handlers.get(path);
}
