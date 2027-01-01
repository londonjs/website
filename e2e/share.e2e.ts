import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { builtPages } from './pages';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const ORIGIN = 'https://london.js.org';

const pages = builtPages();
const pick = (pattern: RegExp) => {
  const url = pages.find((candidate) => pattern.test(candidate));
  if (!url) throw new Error(`No built page matches ${pattern}`);
  return url;
};
const targets = [
  { name: 'blog post', url: pick(/^\/blog\/(?!type\/)[^/]+\/$/) },
  { name: 'event page', url: pick(/^\/events\/[^/]+\/$/) },
  { name: 'photo page', url: pick(/^\/gallery\/photo\/[^/]+\/$/) },
  { name: 'home page', url: '/' },
];

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    delete (Navigator.prototype as unknown as Record<string, unknown>).share;
    delete (navigator as unknown as Record<string, unknown>).share;
  });
});

async function tabTo(page: Page, target: Locator): Promise<void> {
  for (let presses = 0; presses < 300; presses += 1) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error('The button is not in the tab order');
}

async function statusFor(page: Page, button: Locator): Promise<Locator> {
  const id = (await button.getAttribute('id')) ?? '';
  return page.locator(`#${id.replace(/-button$/, '-status')}`);
}

async function canonicalOf(page: Page): Promise<string> {
  const href = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(href).toMatch(/^https:\/\/london\.js\.org\/\S*$/);
  return href as string;
}

for (const { name, url } of targets) {
  test(`share button on the ${name} copies the canonical link`, async ({ page }) => {
    await page.goto(url);
    const canonical = await canonicalOf(page);
    expect(canonical).not.toContain('?');
    const buttons = page.locator('[data-share-button]');
    const count = await buttons.count();
    expect(count, 'a heading button and the footer button').toBe(url === '/' ? 1 : 2);

    for (let index = 0; index < count; index += 1) {
      await page.goto(url);
      const button = buttons.nth(index);
      await expect(button).toBeVisible();
      await tabTo(page, button);
      await page.keyboard.press('Enter');
      const status = await statusFor(page, button);
      await expect(status).toHaveText('Link copied');
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(canonical);
      await expect(button).toBeFocused();
    }
  });
}

test('the footer share button on the 404 page shares the site origin', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await page.locator('#footer-share-button').click();
  await expect(page.locator('#footer-share-status')).toHaveText('Link copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${ORIGIN}/`);
});

test('the lightbox caption share button copies the photo page link', async ({ page }) => {
  await page.goto('/gallery/');
  const tile = page.locator('.photo-tile a').first();
  const photoPage = await tile.getAttribute('data-page');
  expect(photoPage).toMatch(/^\/gallery\/photo\/[^/]+\/$/);
  await tile.click();
  await expect(page.locator('.pswp')).toBeVisible();

  const link = page.locator('.pswp__custom-caption a');
  await expect(link).toHaveText("Open this photo's page");
  await expect(link).toHaveAttribute('href', photoPage as string);

  const results = await new AxeBuilder({ page })
    .include('.pswp__custom-caption')
    .withTags(TAGS)
    .analyze();
  expect(results.violations).toEqual([]);

  await page.locator('#lightbox-share-button').click();
  await expect(page.locator('#lightbox-share-status')).toHaveText('Link copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${ORIGIN}${photoPage}`);
  await expect(page.locator('.pswp')).toBeVisible();
});

test('the buttons fit a 320 px screen and their focus ring has 3:1 contrast', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const { url } of targets) {
    await page.goto(url);
    const buttons = page.locator('[data-share-button]');
    for (let index = 0; index < (await buttons.count()); index += 1) {
      const button = buttons.nth(index);
      await button.scrollIntoViewIfNeeded();
      await expect(button).toBeVisible();
      const box = await button.boundingBox();
      expect(box, `${url}: button ${index}`).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    }
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth, `${url} scrolls sideways`).toBeLessThanOrEqual(clientWidth + 1);
  }

  const ringContrast = async (background: string, text: string) => {
    await page.goto('/');
    const button = page.locator('#footer-share-button');
    await button.focus();
    return page.evaluate(
      ([bg, fg]) => {
        document.body.style.background = bg;
        document.body.style.color = fg;
        const target = document.querySelector<HTMLElement>('#footer-share-button')!;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d', { willReadFrequently: true })!;
        const channels = (colour: string) => {
          context.clearRect(0, 0, 1, 1);
          context.fillStyle = '#000';
          context.fillRect(0, 0, 1, 1);
          context.fillStyle = colour;
          context.fillRect(0, 0, 1, 1);
          return [...context.getImageData(0, 0, 1, 1).data];
        };
        const luminance = ([r, g, b]: number[]) => {
          const [lr, lg, lb] = [r, g, b].map((value) => {
            const s = value / 255;
            return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
        };
        const style = getComputedStyle(target);
        const ring = luminance(channels(style.outlineColor));
        const surface = luminance(channels(bg));
        return (Math.max(ring, surface) + 0.05) / (Math.min(ring, surface) + 0.05);
      },
      [background, text]
    );
  };
  expect(await ringContrast('#161514', '#f2eee4'), 'focus ring on ink').toBeGreaterThanOrEqual(3);
  expect(await ringContrast('#f2eee4', '#161514'), 'focus ring on cream').toBeGreaterThanOrEqual(3);
});

test.describe('when copying is refused', () => {
  test.use({ permissions: [] });

  test('the manual fallback shows the link, takes focus and passes axe', async ({ page }) => {
    await page.addInitScript(() => {
      Clipboard.prototype.writeText = () =>
        Promise.reject(new DOMException('Denied', 'NotAllowedError'));
    });
    await page.goto(targets[0].url);
    const canonical = await canonicalOf(page);
    const button = page.locator('[data-share-button]').first();
    await button.click();

    const input = page.locator('[data-share-input]').first();
    await expect(input).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue(canonical);
    await expect(page.getByLabel('Copy this link').first()).toBeVisible();
    await expect(page.locator('[data-share-status]').first()).toHaveText('Copy this link');

    const results = await new AxeBuilder({ page }).include('[data-share]').withTags(TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
});
