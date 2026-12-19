export function moreThan(n: number): string {
  return Math.max(
    0,
    n < 200 ? Math.ceil(n / 10) * 10 - 10 : Math.ceil(n / 100) * 100 - 100
  ).toLocaleString('en-GB');
}
