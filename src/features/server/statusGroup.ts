export function statusGroup(code: number): string {
  return `${Math.floor(code / 100)}xx`;
}

/** 상태 코드별 행에서 오류 응답(4xx, 5xx)만 남긴다. */
export function errorStatusRows<T extends { statusCode: number }>(items: T[]): T[] {
  return items.filter((i) => i.statusCode >= 400);
}
