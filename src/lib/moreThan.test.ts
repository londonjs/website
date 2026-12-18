import { describe, expect, it } from 'vitest';
import { moreThan } from './moreThan.ts';

describe('moreThan', () => {
  it('rounds 3783 down to "3,700"', () => {
    expect(moreThan(3783)).toBe('3,700');
  });

  it('rounds 4574 down to "4,500"', () => {
    expect(moreThan(4574)).toBe('4,500');
  });

  it('steps an exact hundred down to "3,600" for 3700', () => {
    expect(moreThan(3700)).toBe('3,600');
  });

  it('gives "0" for 100', () => {
    expect(moreThan(100)).toBe('0');
  });

  it('gives "0" for 50', () => {
    expect(moreThan(50)).toBe('0');
  });
});
