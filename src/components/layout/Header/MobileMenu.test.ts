import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test, expect } from 'vitest';

const source = readFileSync(path.resolve('src/components/layout/Header/MobileMenu.astro'), 'utf-8');
const openingTag = source.match(/<div\s[^>]*id="mobile-menu"[^>]*>/)?.[0] ?? '';

describe('MobileMenu dialog semantics', () => {
  test('finds the opening tag of the menu overlay', () => {
    expect(openingTag).not.toBe('');
  });

  test('announces itself as a dialog', () => {
    expect(openingTag).toContain('role="dialog"');
  });

  test('is modal', () => {
    expect(openingTag).toContain('aria-modal="true"');
  });

  test('has an accessible name', () => {
    expect(openingTag).toContain('aria-label="Menu"');
  });
});
