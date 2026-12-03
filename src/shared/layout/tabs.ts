/** 주소의 `?tab=` 값을 읽는다. 화면에 없는 탭 이름이면 첫 탭으로 본다. */
export function pickTab(value: string | null, keys: readonly string[]): string {
  return value !== null && keys.includes(value) ? value : keys[0];
}

/** 탭만 바꾸고 주소의 다른 값(범위 등)은 그대로 둔다. */
export function withTab(params: URLSearchParams, tab: string): URLSearchParams {
  const next = new URLSearchParams(params);
  next.set('tab', tab);
  return next;
}
