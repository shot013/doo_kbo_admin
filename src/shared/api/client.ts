import { tokenStorage } from '../auth/tokenStorage';
import { findMock } from './mockRegistry';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler = () => {};

/** 401 응답 시 호출할 함수(로그인 화면으로 이동)를 등록한다. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler): void {
  onUnauthorized = handler;
}

export interface RequestOptions {
  method?: 'GET' | 'POST';
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  baseUrl?: string;
}

export function buildUrl(baseUrl: string, path: string, query?: RequestOptions['query']): string {
  const url = new URL(path.replace(/^\//, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v !== undefined) url.searchParams.set(k, String(v));
  });
  return url.toString();
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', query, body, baseUrl = import.meta.env.VITE_API_BASE_URL } = options;
  if (import.meta.env.VITE_USE_MOCK === 'true') return mockResponse<T>(path, method, query, body);
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = tokenStorage.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(buildUrl(baseUrl, path, query), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 401) {
    tokenStorage.clear();
    onUnauthorized();
    throw new ApiError(401, '로그인이 필요해요.');
  }
  if (!res.ok) {
    let message = `요청이 실패했어요. (${res.status})`;
    try {
      const data = (await res.json()) as { message?: string | string[] };
      if (data.message)
        message = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    } catch {
      // JSON이 아닌 응답(CloudFront 502 페이지 등)은 기본 문구를 쓴다.
    }
    throw new ApiError(res.status, message);
  }
  return (await res.json()) as T;
}

async function mockResponse<T>(
  path: string,
  method: string,
  query: RequestOptions['query'],
  body: unknown,
): Promise<T> {
  await new Promise((r) => setTimeout(r, 150));
  const found = findMock(path);
  if (!found) throw new ApiError(404, `예시 데이터가 없는 경로예요: ${method} ${path}`);
  return found.handler(query ?? {}, body, found.params) as T;
}
