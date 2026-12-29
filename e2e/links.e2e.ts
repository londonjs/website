import { expect, test, type Page } from '@playwright/test';
import { builtPages } from './pages';

interface Anchor {
  href: string;
  resolved: string;
  target: string;
  rel: string;
}

interface Fetched {
  status: number;
  text: string;
}

const fetched = new Map<string, Fetched>();

async function fetchOnce(page: Page, address: string): Promise<Fetched> {
  const cached = fetched.get(address);
  if (cached) return cached;
  const response = await page.request.get(address);
  const result = { status: response.status(), text: await response.text() };
  fetched.set(address, result);
  return result;
}

async function scrollToBottom(page: Page): Promise<void> {
  for (;;) {
    const atBottom = await page.evaluate(() => {
      window.scrollBy(0, 400);
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    });
    if (atBottom) return;
    await page.waitForTimeout(100);
  }
}

async function imageState(page: Page, index: number): Promise<'loaded' | 'hidden' | 'broken'> {
  return page.evaluate((i) => {
    const img = document.querySelectorAll('img')[i];
    for (let el: Element | null = img; el; el = el.parentElement) {
      if (getComputedStyle(el).display === 'none') return 'hidden';
    }
    return img.complete && img.naturalWidth > 0 ? 'loaded' : 'broken';
  }, index);
}

function decode(fragment: string): string {
  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment;
  }
}

for (const url of builtPages()) {
  test(`links ${url}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-375', 'runs once');

    const response = await page.goto(url, { waitUntil: 'load' });
    expect.soft(response?.status(), `HTTP status for ${url}`).toBe(200);

    const here = new URL(page.url());
    const anchors: Anchor[] = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]')).map((a) => ({
        href: a.getAttribute('href') ?? '',
        resolved: a.href,
        target: a.getAttribute('target') ?? '',
        rel: a.getAttribute('rel') ?? '',
      }))
    );
    const ids = new Set(
      await page.evaluate(() => Array.from(document.querySelectorAll('[id]')).map((el) => el.id))
    );

    for (const anchor of anchors) {
      const href = anchor.href.trim();
      const where = `${url}: link ${JSON.stringify(anchor.href)}`;

      expect.soft(href === '' || href === '#', `${where} is empty`).toBe(false);
      expect.soft(/^(mailto|tel):/i.test(href), `${where} uses mailto: or tel:`).toBe(false);

      let target: URL;
      try {
        target = new URL(anchor.resolved);
      } catch {
        continue;
      }
      if (target.protocol !== 'http:' && target.protocol !== 'https:') continue;

      if (target.origin !== here.origin) {
        if (anchor.target === '_blank') {
          const tokens = anchor.rel.toLowerCase().split(/\s+/);
          expect
            .soft(tokens, `${where} opens a new tab without rel="noopener"`)
            .toContain('noopener');
        }
        continue;
      }

      expect
        .soft(
          /\/$|\.[a-z0-9]+$/i.test(target.pathname),
          `${where} has no trailing slash, so GitHub Pages redirects it`
        )
        .toBe(true);

      const fragment = decode(target.hash.slice(1));
      target.hash = '';
      const address = target.href;

      if (address === here.href.split('#')[0]) {
        if (fragment) {
          expect
            .soft(ids.has(fragment), `${where} has no element with id "${fragment}"`)
            .toBe(true);
        }
        continue;
      }

      const result = await fetchOnce(page, address);
      expect.soft(result.status, `${where} returned HTTP ${result.status}`).toBe(200);
      if (fragment && result.status === 200) {
        expect
          .soft(
            result.text.includes(`id="${fragment}"`),
            `${where} points at ${target.pathname}, which has no element with id "${fragment}"`
          )
          .toBe(true);
      }
    }

    await scrollToBottom(page);
    const images = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).map((img) => img.currentSrc || img.src)
    );
    await Promise.all(
      images.map((src, index) =>
        expect.soft
          .poll(() => imageState(page, index), {
            message: `${url}: image ${JSON.stringify(src)} did not load`,
            timeout: 10_000,
          })
          .not.toBe('broken')
      )
    );
  });
}
