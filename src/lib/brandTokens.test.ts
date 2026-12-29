import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Brand token lock. The colour tokens in the @theme block of
// src/styles/global.css are the London.js brand. Any change to a token turns
// this test red until the snapshot is updated on purpose with
// `npx vitest run src/lib/brandTokens.test.ts -u`, so the pull request diff
// shows every old and new value. Each text pair the site uses must also keep
// WCAG AA contrast (4.5:1).

const css = fs.readFileSync(path.resolve('src/styles/global.css'), 'utf8');
const theme = css.match(/@theme\s*\{([\s\S]*?)\}/)?.[1] ?? '';
const tokens: Record<string, string> = Object.fromEntries(
  [...theme.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6,8})\s*;/g)].map((m) => [
    m[1],
    m[2].toLowerCase(),
  ])
);

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const textPairs: [string, string][] = [
  ['brand-ink', 'brand-yellow'],
  ['brand-ink', 'brand-cream'],
  ['brand-ink-soft', 'brand-cream'],
  ['brand-cream', 'brand-ink'],
  ['brand-cream', 'brand-surface'],
  ['brand-yellow', 'brand-ink'],
  ['brand-yellow', 'brand-surface'],
  ['brand-mute-on-ink', 'brand-ink'],
  ['brand-mute-on-ink', 'brand-surface'],
];

describe('brand tokens', () => {
  it('match the locked brand palette', async () => {
    const lines = Object.entries(tokens)
      .map(([name, value]) => `--color-${name}: ${value}`)
      .join('\n');
    await expect(lines + '\n').toMatchFileSnapshot('./__snapshots__/brand.tokens.txt');
  });

  it.each(textPairs)('%s on %s reaches 4.5:1', (fg, bg) => {
    expect(tokens[fg], fg).toBeDefined();
    expect(tokens[bg], bg).toBeDefined();
    expect(contrast(tokens[fg] ?? '', tokens[bg] ?? '')).toBeGreaterThanOrEqual(4.5);
  });
});
