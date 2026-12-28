import { expect, test, type Page } from '@playwright/test';
import { builtPages } from './pages';

interface Control {
  idx: number;
  label: string;
}

interface Focused {
  idx: number;
  label: string;
  href: string;
  outlineStyle: string;
  outlineWidth: number;
  boxShadow: string;
  ringContrast: number;
}

async function removeIframes(page: Page): Promise<void> {
  await page.evaluate(() => document.querySelectorAll('iframe').forEach((frame) => frame.remove()));
}

async function tagControls(page: Page): Promise<Control[]> {
  return page.evaluate(() => {
    const selector =
      'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
    const controls: { idx: number; label: string }[] = [];
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
      if (el.matches(':disabled')) continue;
      if (el.closest('[inert], [aria-hidden="true"]')) continue;
      const closed = el.closest('details:not([open])');
      if (closed && !(el.tagName === 'SUMMARY' && el.parentElement === closed)) continue;
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      const idx = controls.length;
      el.setAttribute('data-kidx', String(idx));
      const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
      const name = text || el.getAttribute('aria-label') || el.getAttribute('href') || '';
      controls.push({ idx, label: `${el.tagName.toLowerCase()} "${name.slice(0, 40)}"` });
    }
    return controls;
  });
}

async function readFocused(page: Page): Promise<Focused | null> {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body || el === document.documentElement) return null;
    el.getAnimations().forEach((animation) => animation.finish());
    const style = getComputedStyle(el);
    const raw = el.getAttribute('data-kidx');
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    const name = text || el.getAttribute('aria-label') || el.getAttribute('href') || '';
    const parse = (c: string) => {
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (!m) return [255, 255, 255, 1];
      const p = m[1]
        .split(/[\s,/]+/)
        .filter(Boolean)
        .map(Number);
      return [p[0], p[1], p[2], p[3] ?? 1];
    };
    const lum = (rgb: number[]) => {
      const [r, g, b] = rgb.slice(0, 3).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    let bg = [255, 255, 255, 1];
    const box = el.getBoundingClientRect();
    const reach = parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth);
    for (let up = el.parentElement; up; up = up.parentElement) {
      const r = up.getBoundingClientRect();
      const covers =
        r.left <= box.left - reach &&
        r.top <= box.top - reach &&
        r.right >= box.right + reach &&
        r.bottom >= box.bottom + reach;
      const c = parse(getComputedStyle(up).backgroundColor);
      if (covers && c[3] > 0.5) {
        bg = c;
        break;
      }
    }
    const l1 = lum(parse(style.outlineColor));
    const l2 = lum(bg);
    const ringContrast = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    return {
      ringContrast,
      idx: raw === null ? -1 : Number(raw),
      label: `${el.tagName.toLowerCase()} "${name.slice(0, 40)}"`,
      href: el.getAttribute('href') ?? '',
      outlineStyle: style.outlineStyle,
      outlineWidth: parseFloat(style.outlineWidth),
      boxShadow: style.boxShadow,
    };
  });
}

for (const url of builtPages()) {
  test(`keyboard ${url}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'tablet-768', 'runs at phone and desktop widths only');

    await page.goto(url, { waitUntil: 'load' });

    const frames = await page.evaluate(() =>
      Array.from(document.querySelectorAll('iframe')).map((frame) => ({
        title: (frame.getAttribute('title') ?? '').trim(),
        src: frame.getAttribute('src') ?? '',
      }))
    );
    for (const frame of frames) {
      expect
        .soft(frame.title, `${url}: iframe ${JSON.stringify(frame.src)} has no title`)
        .not.toBe('');
    }
    await removeIframes(page);

    const expected = await tagControls(page);
    expect.soft(expected.length, `${url}: no focusable controls found`).toBeGreaterThan(0);

    const visited = new Set<number>();
    const firstVisits: Focused[] = [];
    for (let press = 0; press < expected.length + 5; press++) {
      await page.keyboard.press('Tab');
      const focused = await readFocused(page);
      if (!focused) continue;

      const hasOutline = focused.outlineStyle !== 'none' && focused.outlineWidth >= 2;
      const hasShadow = focused.boxShadow !== 'none';
      expect
        .soft(
          hasOutline || hasShadow,
          `${url}: ${focused.label} shows no visible focus (outline ${focused.outlineStyle} ${focused.outlineWidth}px, box-shadow ${focused.boxShadow})`
        )
        .toBe(true);
      if (hasOutline) {
        expect
          .soft(
            focused.ringContrast,
            `${url}: ${focused.label} focus ring contrast ${focused.ringContrast.toFixed(2)}:1 is under 3:1`
          )
          .toBeGreaterThanOrEqual(3);
      }

      if (focused.idx >= 0 && !visited.has(focused.idx)) {
        visited.add(focused.idx);
        firstVisits.push(focused);
      }
    }

    for (const control of expected) {
      expect
        .soft(visited.has(control.idx), `${url}: Tab never reached ${control.label}`)
        .toBe(true);
    }

    let highest = -1;
    for (const visit of firstVisits) {
      expect
        .soft(visit.idx > highest, `${url}: ${visit.label} was reached out of source order`)
        .toBe(true);
      highest = Math.max(highest, visit.idx);
    }

    await page.goto(url, { waitUntil: 'load' });
    await removeIframes(page);
    await page.keyboard.press('Tab');
    const skip = await readFocused(page);
    expect.soft(skip?.href ?? '', `${url}: first Tab does not reach a skip link`).toMatch(/^#.+/);

    const targetId = decodeURIComponent((skip?.href ?? '').slice(1));
    const targetExists = await page.evaluate(
      (id) => document.getElementById(id) !== null,
      targetId
    );
    expect.soft(targetExists, `${url}: skip link points at missing id "${targetId}"`).toBe(true);

    if (targetExists) {
      await page.keyboard.press('Enter');
      const onTarget = () =>
        page.evaluate((id) => document.activeElement === document.getElementById(id), targetId);
      if (!(await onTarget())) {
        await page.keyboard.press('Tab');
        const inside = await page.evaluate(
          (id) => document.getElementById(id)?.contains(document.activeElement) ?? false,
          targetId
        );
        expect
          .soft(inside, `${url}: after the skip link, focus did not move into "${targetId}"`)
          .toBe(true);
      }
    }
  });

  test(`targets ${url}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'tablet-768', 'runs at phone and desktop widths only');

    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready.then(() => true));

    const result = await page.evaluate(() => {
      const hasOwnText = (el: Element) =>
        Array.from(el.childNodes).some(
          (node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== ''
        );
      const inSentence = (el: HTMLElement) => {
        if (getComputedStyle(el).display !== 'inline') return false;
        for (let up = el.parentElement; up; up = up.parentElement) {
          if (hasOwnText(up)) return true;
          if (getComputedStyle(up).display !== 'inline') return false;
        }
        return false;
      };

      const small: { label: string; width: number; height: number }[] = [];
      let measured = 0;
      for (const el of Array.from(document.querySelectorAll<HTMLElement>('a[href], button'))) {
        if (el.closest('[inert], [aria-hidden="true"]')) continue;
        if (getComputedStyle(el).visibility === 'hidden') continue;
        const box = el.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) continue;
        measured++;
        if (box.width >= 24 && box.height >= 24) continue;
        if (inSentence(el)) continue;

        el.focus({ preventScroll: true });
        const focusedBox = el.getBoundingClientRect();
        el.blur();
        if (focusedBox.width >= 24 && focusedBox.height >= 24) continue;

        const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
        const name = text || el.getAttribute('aria-label') || el.getAttribute('href') || '';
        small.push({
          label: `${el.tagName.toLowerCase()} "${name.slice(0, 40)}"`,
          width: Math.round(box.width * 10) / 10,
          height: Math.round(box.height * 10) / 10,
        });
      }
      return { measured, small };
    });

    expect.soft(result.measured, `${url}: no links or buttons found`).toBeGreaterThan(0);
    for (const item of result.small) {
      expect
        .soft(
          false,
          `${url}: ${item.label} is ${item.width} by ${item.height} px, under the 24 by 24 px minimum`
        )
        .toBe(true);
    }
  });
}

test('mobile menu opens, traps focus and closes', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-375', 'phone menu only');

  await page.goto('/', { waitUntil: 'load' });
  const menuButton = page.locator('#menu-button');
  const menu = page.locator('#mobile-menu');

  await expect
    .soft(menuButton, '/: menu button should start collapsed')
    .toHaveAttribute('aria-expanded', 'false');

  await menuButton.click();
  await expect
    .soft(menuButton, '/: menu button should report expanded after a click')
    .toHaveAttribute('aria-expanded', 'true');
  await expect.soft(menu, '/: open menu should not be inert').not.toHaveAttribute('inert', /.*/);
  await expect.soft(menu, '/: open menu should be in the viewport').toBeInViewport();

  for (let press = 1; press <= 10; press++) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(
      () => document.activeElement?.closest('#mobile-menu') != null
    );
    expect.soft(inside, `/: focus left the open menu on Tab press ${press}`).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect
    .soft(menuButton, '/: menu button should report collapsed after Escape')
    .toHaveAttribute('aria-expanded', 'false');
  await expect.soft(menu, '/: closed menu should be inert again').toHaveAttribute('inert', /.*/);
  await expect.soft(menuButton, '/: focus should return to the menu button').toBeFocused();
});
