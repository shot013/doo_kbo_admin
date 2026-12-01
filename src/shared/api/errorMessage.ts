/** 요청이 서버에 닿지 못한 경우. HTTP 상태 코드 대신 쓴다. */
export const NETWORK_ERROR = 0;
export const TIMEOUT_ERROR = -1;

/**
 * 실패한 요청을 화면에 보일 한국어 문장으로 바꾼다.
 * 서버 원문(영어)은 화면에서 작은 글씨로 따로 보인다.
 */
export function errorMessage(status: number, serverMessage?: string): string {
  if (status === TIMEOUT_ERROR) return '서버가 제때 대답하지 않았어요. 잠시 뒤 다시 시도해 주세요.';
  if (status === NETWORK_ERROR)
    return '서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.';
  if (status === 400 && serverMessage?.includes('must not exceed'))
    return '조회 기간이 너무 길어요. 92일 안으로 골라 주세요.';
  if (status === 400) return '조회 조건이 맞지 않아요.';
  if (status === 401) return '로그인이 필요해요.';
  if (status === 403) return '이 정보를 볼 권한이 없어요.';
  if (status === 404) return '요청한 정보를 찾지 못했어요.';
  if (status === 429) return '요청이 너무 많아요. 잠시 뒤 다시 시도해 주세요.';
  if (status >= 500) return '서버에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.';
  return `요청이 실패했어요. (${status})`;
}

/** 다시 보내도 결과가 같은 오류(4xx)는 재시도하지 않는다. */
export function shouldRetry(failureCount: number, status: number | undefined): boolean {
  if (status !== undefined && status >= 400 && status < 500) return false;
  return failureCount < 1;
}
