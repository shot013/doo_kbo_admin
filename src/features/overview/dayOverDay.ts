/** 오늘 사용자 수의 어제 대비 변화율. 어제 값이 없으면 null. */
export function dayOverDay(today: number, yesterday: number): number | null {
  if (yesterday <= 0) return null;
  return (today - yesterday) / yesterday;
}
