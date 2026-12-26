import { describe, expect, it } from 'vitest';
import { easeOutCubic, formatCount, frameValue, shouldAnimate } from './countUp.ts';

describe('easeOutCubic', () => {
  it('runs from 0 to 1 and clamps outside that range', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875, 10);
    expect(easeOutCubic(-3)).toBe(0);
    expect(easeOutCubic(7)).toBe(1);
  });
});

describe('formatCount', () => {
  it('formats with en-GB separators and fixed decimals', () => {
    expect(formatCount(4574, 0)).toBe('4,574');
    expect(formatCount(4.7, 1)).toBe('4.7');
    expect(formatCount(0, 1)).toBe('0.0');
    expect(formatCount(0, 0)).toBe('0');
  });
});

describe('frameValue', () => {
  it('starts at 0, passes the eased midpoint and ends exactly on target for a whole number', () => {
    expect(frameValue(24, 0, 0)).toBe(0);
    expect(frameValue(24, 0, 0.5)).toBe(21);
    expect(frameValue(24, 0, 1)).toBe(24);
    expect(frameValue(4574, 0, 1)).toBe(4574);
  });

  it('starts at 0, passes the eased midpoint and ends exactly on target for 4.7', () => {
    expect(frameValue(4.7, 1, 0)).toBe(0);
    expect(frameValue(4.7, 1, 0.5)).toBe(4.1);
    expect(frameValue(4.7, 1, 1)).toBe(4.7);
  });

  it('rounds to the requested number of decimals', () => {
    for (const progress of [0.1, 0.33, 0.77]) {
      const value = frameValue(4.7, 1, progress);
      expect(Math.round(value * 10) / 10).toBe(value);
      const whole = frameValue(4574, 0, progress);
      expect(Number.isInteger(whole)).toBe(true);
    }
  });

  it('never goes above the target, even when progress overshoots', () => {
    for (let step = 0; step <= 200; step++) {
      const progress = step / 100;
      expect(frameValue(4574, 0, progress)).toBeLessThanOrEqual(4574);
      expect(frameValue(4.7, 1, progress)).toBeLessThanOrEqual(4.7);
      expect(frameValue(24, 0, progress)).toBeLessThanOrEqual(24);
    }
  });

  it('never goes below zero when progress is negative', () => {
    expect(frameValue(24, 0, -1)).toBe(0);
  });
});

describe('shouldAnimate', () => {
  it('is true only without reduced motion and with an observer', () => {
    expect(shouldAnimate({ reducedMotion: false, hasObserver: true })).toBe(true);
    expect(shouldAnimate({ reducedMotion: false, hasObserver: false })).toBe(false);
    expect(shouldAnimate({ reducedMotion: true, hasObserver: true })).toBe(false);
    expect(shouldAnimate({ reducedMotion: true, hasObserver: false })).toBe(false);
  });
});
