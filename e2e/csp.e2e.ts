import { expect, test } from '@playwright/test';
import { builtPages } from './pages';

for (const url of builtPages()) {
  test(`csp ${url}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1280', 'runs once');

    await page.addInitScript(() => {
      (window as unknown as { cspViolations: string[] }).cspViolations = [];
      document.addEventListener('securitypolicyviolation', (event) => {
        (window as unknown as { cspViolations: string[] }).cspViolations.push(
          `${event.effectiveDirective} ${event.blockedURI}`
        );
      });
    });
    await page.goto(url, { waitUntil: 'load' });

    const meta = await page.evaluate(
      () =>
        document
          .querySelector('meta[http-equiv="Content-Security-Policy"]')
          ?.getAttribute('content') ?? ''
    );
    expect.soft(meta, `${url}: no Content-Security-Policy meta tag`).toContain("object-src 'none'");

    const tile = page.locator('.photo-tile a').first();
    if ((await tile.count()) > 0) {
      await tile.click();
      await expect.soft(page.locator('.pswp'), `${url}: photo viewer did not open`).toBeVisible();
    }

    const violations = await page.evaluate(
      () => (window as unknown as { cspViolations: string[] }).cspViolations
    );
    expect.soft(violations, `${url}: blocked by the Content Security Policy`).toEqual([]);
  });
}
