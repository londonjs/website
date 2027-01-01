import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { builtPages } from './pages';

const ORIGIN = 'https://london.js.org';
const MAX_IMAGE_BYTES = 300 * 1024;
const MAX_DESCRIPTION = 155;

function distFile(url: string): string {
  const file = url.endsWith('/') ? `${url}index.html` : url;
  return join(process.cwd(), 'dist', file);
}

// eslint-disable-next-line no-empty-pattern
test('page titles are unique across pages', async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-1280', 'runs once');
  const seen = new Map<string, string>();
  for (const url of builtPages()) {
    const title = readFileSync(distFile(url), 'utf8').match(/<title>([\s\S]*?)<\/title>/)?.[1];
    expect(title, `${url}: no title`).toBeTruthy();
    expect(
      seen.get(title!),
      `${url}: the title "${title}" is also used by ${seen.get(title!)}`
    ).toBe(undefined);
    seen.set(title!, url);
  }
});

for (const url of builtPages()) {
  test(`social preview ${url}`, async ({ page, request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1280', 'runs once');
    const isNotFound = url === '/404.html';
    const isPost = /^\/blog\/(?!type\/)[^/]+\/$/.test(url);

    await page.goto(url);

    const values = (selector: string, attribute = 'content') =>
      page
        .locator(selector)
        .evaluateAll(
          (elements, name) => elements.map((element) => element.getAttribute(name)),
          attribute
        );
    const one = async (selector: string, attribute = 'content'): Promise<string> => {
      const found = await values(selector, attribute);
      expect(found, `${url}: ${selector} should appear once`).toHaveLength(1);
      expect(found[0], `${url}: ${selector} should not be empty`).toBeTruthy();
      return found[0] as string;
    };
    const meta = (property: string) => one(`meta[property="${property}"]`);
    const named = (name: string) => one(`meta[name="${name}"]`);

    await expect(page.locator('head > title')).toHaveCount(1);
    expect((await page.title()).trim(), `${url}: empty title`).not.toBe('');

    // Check 1: each tag appears once.
    const description = await named('description');
    expect(await meta('og:title')).toBeTruthy();
    expect(await meta('og:description')).toBe(description);
    const ogUrl = await meta('og:url');
    expect(await meta('og:site_name')).toBe('London.js');
    expect(await meta('og:locale')).toBe('en_GB');
    expect(await meta('og:type')).toBe(isPost ? 'article' : 'website');
    const image = await meta('og:image');
    expect((await meta('og:image:alt')).length, `${url}: og:image:alt`).toBeGreaterThan(0);
    const width = Number(await meta('og:image:width'));
    const height = Number(await meta('og:image:height'));
    const type = await meta('og:image:type');
    expect(await named('twitter:card')).toBe('summary_large_image');
    expect(await named('twitter:image')).toBe(image);
    expect((await named('twitter:image:alt')).length, `${url}: twitter:image:alt`).toBeGreaterThan(
      0
    );

    // Check 2: the description rule.
    expect(description.length, `${url}: description length`).toBeLessThanOrEqual(MAX_DESCRIPTION);
    expect(description, `${url}: description has Markdown or HTML`).not.toMatch(
      /[<>`*]|\]\(|&[a-z#0-9]+;/
    );
    expect(description, `${url}: description white space`).not.toMatch(/^\s|\s$|\s{2}|[\n\t]/);
    expect(description, `${url}: description ends in a punctuation fragment`).not.toMatch(
      /[,;:(\-/&]$/
    );

    // Check 3: absolute https URLs on the site.
    expect(image, `${url}: og:image`).toMatch(/^https:\/\/london\.js\.org\/\S+$/);
    expect(ogUrl, `${url}: og:url`).toMatch(/^https:\/\/london\.js\.org\/\S*$/);
    if (isNotFound) {
      expect(ogUrl).toBe(`${ORIGIN}/`);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    } else {
      expect(await one('link[rel="canonical"]', 'href')).toBe(ogUrl);
    }

    // The image: fetched through the test's own baseURL, never the live site.
    const response = await request.get(new URL(image).pathname);
    expect(response.status(), `${url}: ${image}`).toBe(200);
    expect(response.headers()['content-type'] ?? '', `${url}: content type`).toMatch(/^image\//);
    const body = await response.body();
    expect(body.length, `${url}: ${image} is ${body.length} bytes`).toBeLessThan(MAX_IMAGE_BYTES);
    const file = await sharp(body).metadata();
    expect([width, height], `${url}: stated size`).toEqual([file.width, file.height]);
    expect(type, `${url}: stated type`).toBe(`image/${file.format}`);
  });
}
