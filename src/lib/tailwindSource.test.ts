import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Tailwind must build classes from templates only. Scanning the whole repo
// turned stray words in scripts, tests and docs into shipped CSS.
const css = fs.readFileSync(path.resolve('src/styles/global.css'), 'utf8');
const sources = [...css.matchAll(/^@source\s+(not\s+)?'([^']+)';$/gm)].map((m) =>
  `${m[1] ? 'not ' : ''}${m[2]}`.trim()
);

describe('Tailwind source scanning', () => {
  it('turns off automatic scanning', () => {
    expect(css).toMatch(/^@import 'tailwindcss' source\(none\);$/m);
  });

  it('scans the page, component and layout templates only', () => {
    expect(sources).toEqual(['../pages', '../components', '../layouts']);
  });
});
