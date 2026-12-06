import { existsSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const DIST = join(process.cwd(), 'dist');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const ENFORCE = process.env.A11Y_ENFORCE === 'true';

type Group = 'page' | 'third-party';

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

function toUrl(file: string): string {
  const rel = relative(DIST, file).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

function builtPages(): string[] {
  if (!existsSync(DIST)) {
    throw new Error('dist/ not found: run npm run build before the accessibility test');
  }
  const pages = htmlFiles(DIST).map(toUrl).sort();
  if (pages.length === 0) {
    throw new Error('No .html files found under dist/');
  }
  return pages;
}

async function classify(page: Page, target: unknown[], cache: Map<string, Group>): Promise<Group> {
  const frameSelector = target[0];
  if (target.length < 2 || typeof frameSelector !== 'string') return 'page';
  const cached = cache.get(frameSelector);
  if (cached) return cached;
  let group: Group = 'page';
  try {
    const src = await page.locator(frameSelector).first().getAttribute('src', { timeout: 2000 });
    if (src) {
      const own = new URL(page.url()).origin;
      const frameOrigin = new URL(src, page.url()).origin;
      if (frameOrigin !== 'null' && frameOrigin !== own) group = 'third-party';
    }
  } catch {
    group = 'page';
  }
  cache.set(frameSelector, group);
  return group;
}

for (const url of builtPages()) {
  test(`axe ${url}`, async ({ page }, testInfo) => {
    const response = await page.goto(url);
    expect(response?.status(), `HTTP status for ${url}`).toBe(200);

    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();

    const cache = new Map<string, Group>();
    const violations: { rule: string; impact: string; nodes: number; group: Group }[] = [];
    for (const violation of results.violations) {
      const counts: Record<Group, number> = { page: 0, 'third-party': 0 };
      for (const node of violation.nodes) {
        counts[await classify(page, node.target as unknown[], cache)] += 1;
      }
      for (const group of ['page', 'third-party'] as const) {
        if (counts[group] > 0) {
          violations.push({
            rule: violation.id,
            impact: violation.impact ?? 'unknown',
            nodes: counts[group],
            group,
          });
        }
      }
    }

    await testInfo.attach('axe-results', {
      body: JSON.stringify({
        page: url,
        viewport: page.viewportSize()?.width ?? 0,
        violations,
      }),
      contentType: 'application/json',
    });

    if (ENFORCE) {
      expect(violations, `accessibility violations on ${url}`).toEqual([]);
    }
  });
}
