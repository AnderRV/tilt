import { expect, test, type Page } from '@playwright/test';

// T-032: the puzzle label fits on one line at 375px wide.
async function isOneLine(page: Page): Promise<void> {
  const el = page.locator('#puzzle-no');
  await expect(el).not.toBeEmpty();
  const { height, lineHeight } = await el.evaluate((n) => {
    const cs = getComputedStyle(n);
    let lh = parseFloat(cs.lineHeight);
    if (cs.lineHeight === 'normal') {
      // Measure a real one-line box: a clone with the same font and a single character.
      const probe = n.cloneNode(false) as HTMLElement;
      probe.removeAttribute('id');
      probe.textContent = 'X';
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;padding:0;border:0;';
      n.parentElement!.appendChild(probe);
      lh = probe.getBoundingClientRect().height;
      probe.remove();
    }
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const border = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    return { height: n.getBoundingClientRect().height - pad - border, lineHeight: lh };
  });
  // Content height is exactly one line box (allow 2px for sub-pixel rounding).
  expect(Math.abs(height - lineHeight)).toBeLessThanOrEqual(2);
}

test.use({ viewport: { width: 375, height: 812 } });

for (const [name, query] of [
  ['before launch', '?today=2026-10-21'],
  ['after launch', '?today=2026-11-10'],
  ['practice day', '?today=2026-11-30&date=2026-11-20'],
]) {
  test(`label is one line at 375px: ${name}`, async ({ page }) => {
    await page.goto('/' + query);
    await isOneLine(page);
  });
}
