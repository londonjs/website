export function nextFocusIndex(count: number, current: number, backwards: boolean): number {
  if (count <= 0 || current < 0) return 0;
  if (backwards) return current === 0 ? count - 1 : current - 1;
  return current === count - 1 ? 0 : current + 1;
}
