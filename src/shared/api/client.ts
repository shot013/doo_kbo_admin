import { tokenStorage } from '../auth/tokenStorage';
import { errorMessage, NETWORK_ERROR, TIMEOUT_ERROR } from './errorMessage';
import { findMock } from './mockRegistry';

/** 서버가 이 시간 안에 대답하지 않으면 요청을 끊는다. */
const TIMEOUT_MS = 15_000;

export class ApiError extends Error {
  readonly status: number;
  /** 서버나 브라우저가 준 원문. 화면에 작은 글씨로 덧붙인다. */
  readonly detail?: string;

  constructor(status: number, message: string, detail?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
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
  /** false면 401에도 로그인 화면으로 보내지 않는다(로그인 요청 자체). */
  redirectOnUnauthorized?: boolean;
}

export function buildUrl(baseUrl: string, path: string, query?: RequestOptions['query']): string {
  const url = new URL(path.replace(/^\//, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v !== undefined) url.searchParams.set(k, String(v));
  });
  return url.toString();
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    query,
    body,
    baseUrl = import.meta.env.VITE_API_BASE_URL,
    redirectOnUnauthorized = true,
  } = options;
  if (import.meta.env.VITE_USE_MOCK === 'true') return mockResponse<T>(path, method, query, body);
  if (!baseUrl)
    throw new ApiError(
      NETWORK_ERROR,
      'API 주소 설정(VITE_API_BASE_URL)이 없어요. .env를 확인하거나 VITE_USE_MOCK=true로 띄워 주세요.',
    );
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = tokenStorage.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(buildUrl(baseUrl, path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    const timedOut = e instanceof DOMException && e.name === 'TimeoutError';
    const status = timedOut ? TIMEOUT_ERROR : NETWORK_ERROR;
    throw new ApiError(status, errorMessage(status), e instanceof Error ? e.message : undefined);
  }

  if (res.status === 401 && redirectOnUnauthorized) {
    tokenStorage.clear();
    onUnauthorized();
    throw new ApiError(401, '로그인 시간이 끝났어요. 다시 로그인해 주세요.');
  }
  if (!res.ok) {
    let detail: string | undefined;
    try {
      const data = (await res.json()) as { message?: string | string[] };
      if (data.message)
        detail = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    } catch {
      // JSON이 아닌 응답(CloudFront 502 페이지 등)은 원문 없이 상태 코드로만 안내한다.
    }
    throw new ApiError(res.status, errorMessage(res.status, detail), detail);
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
