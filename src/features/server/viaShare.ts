/**
 * 접속 경로(직접·CloudFront) 비율(정수 %). 호출이 0건이면 비율이 없으므로
 * 0%/100%로 보이지 않게 둘 다 null을 돌려준다.
 */
export function viaShare(totals: { directCount: number; cloudfrontCount: number }): {
  cloudfrontPct: number | null;
  directPct: number | null;
} {
  const total = totals.directCount + totals.cloudfrontCount;
  if (total === 0) return { cloudfrontPct: null, directPct: null };
  const cloudfrontPct = Math.round((totals.cloudfrontCount / total) * 100);
  return { cloudfrontPct, directPct: 100 - cloudfrontPct };
}
