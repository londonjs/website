export function easeOutCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return 1 - (1 - clamped) ** 3;
}

export function formatCount(value: number, decimals: number): string {
  return value.toLocaleString('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function frameValue(target: number, decimals: number, progress: number): number {
  if (progress >= 1) return target;
  const factor = 10 ** decimals;
  const rounded = Math.round(target * easeOutCubic(progress) * factor) / factor;
  return Math.min(target, rounded);
}

export function shouldAnimate(env: { reducedMotion: boolean; hasObserver: boolean }): boolean {
  return !env.reducedMotion && env.hasObserver;
}
