export function statusGroup(code: number): string {
  return `${Math.floor(code / 100)}xx`;
}
