import { expect, test } from '@playwright/test';
import { builtPages } from './pages';

const WIDTHS = [320, 375, 768, 1024, 1280];
const HEIGHT = 900;

for (const url of builtPages()) {
  test(`reflow ${url}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-375', 'runs once');

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: HEIGHT });
      await page.goto(url, { waitUntil: 'load' });
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect
        .soft(
          scrollWidth,
          `${url} scrolls sideways at ${width}px: scrollWidth ${scrollWidth}, clientWidth ${clientWidth}`
        )
        .toBeLessThanOrEqual(clientWidth + 1);
    }
  });
}
