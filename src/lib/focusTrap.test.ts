import { describe, test, expect } from 'vitest';
import { nextFocusIndex } from './focusTrap';

describe('nextFocusIndex', () => {
  test('moves forward and wraps from the last element to the first', () => {
    expect(nextFocusIndex(4, 0, false)).toBe(1);
    expect(nextFocusIndex(4, 2, false)).toBe(3);
    expect(nextFocusIndex(4, 3, false)).toBe(0);
  });

  test('moves backward and wraps from the first element to the last', () => {
    expect(nextFocusIndex(4, 3, true)).toBe(2);
    expect(nextFocusIndex(4, 1, true)).toBe(0);
    expect(nextFocusIndex(4, 0, true)).toBe(3);
  });

  test('stays on the only element when there is a single one', () => {
    expect(nextFocusIndex(1, 0, false)).toBe(0);
    expect(nextFocusIndex(1, 0, true)).toBe(0);
  });

  test('returns 0 when there are no elements', () => {
    expect(nextFocusIndex(0, -1, false)).toBe(0);
    expect(nextFocusIndex(0, 0, true)).toBe(0);
  });

  test('returns 0 when focus starts outside the menu', () => {
    expect(nextFocusIndex(3, -1, false)).toBe(0);
    expect(nextFocusIndex(3, -1, true)).toBe(0);
  });
});
