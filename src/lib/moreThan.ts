export function moreThan(n: number): string {
  return Math.max(0, Math.ceil(n / 100) * 100 - 100).toLocaleString('en-GB');
}
