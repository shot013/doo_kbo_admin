/** 한 쿼리가 DB 전체 실행 시간의 30%를 넘게 쓰면 눈에 띄게 표시한다. */
export const HEAVY_SHARE = 0.3;

export function sharePercent(share: number | null): number {
  if (share === null) return 0;
  return Math.round(share * 1000) / 10;
}

export function isHeavyShare(share: number | null): boolean {
  return share !== null && share > HEAVY_SHARE;
}
