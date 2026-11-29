import { expect, test, type Page } from '@playwright/test';

// T-031: at desktop sizes the board is centred under the header and fully visible, with or without the test banner.
async function box(page: Page, sel: string) {
  const b = await page.locator(sel).first().boundingBox();
  if (!b) throw new Error(`no box for ${sel}`);
  return b;
}

for (const [width, height] of [[1280, 800], [1440, 900], [900, 800], [960, 800], [1039, 1000]] as const) {
  for (const query of ['', '?today=2026-11-10']) {
    test(`board centred and above the fold at ${width}x${height} ${query || '(normal)'}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-10-20T12:00:00Z'));
      await page.setViewportSize({ width, height });
      await page.goto(`/${query}`);
      const board = await box(page, '#board');
      const h1 = await box(page, 'h1');
      const mid = board.x + board.width / 2;
      expect(Math.abs(mid - width / 2)).toBeLessThanOrEqual(4);
      expect(Math.abs(mid - (h1.x + h1.width / 2))).toBeLessThanOrEqual(4);
      expect(board.y).toBeGreaterThanOrEqual(0);
      expect(board.y + board.height).toBeLessThanOrEqual(height);
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(height);
      for (const sel of ['.hud', '#undo', '#restart', '#stats-open', '#help-open', '#prev-day', '#next-day']) {
        const b = await box(page, sel);
        expect(b.y + b.height, sel).toBeLessThanOrEqual(height);
      }
      if (query) {
        const banner = await box(page, '#test-banner');
        for (const sel of ['#board', '.controls:not(.days)', '.days']) {
          const b = await box(page, sel);
          const overlap = banner.x < b.x + b.width && b.x < banner.x + banner.width
            && banner.y < b.y + b.height && b.y < banner.y + banner.height;
          expect(overlap, `banner overlaps ${sel}`).toBe(false);
        }
      }
    });
  }
}

test('mobile 375x812: banner does not cover the board', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.clock.setFixedTime(new Date('2026-10-20T12:00:00Z'));
  await page.goto('/?today=2026-11-10');
  const banner = await box(page, '#test-banner');
  const b = await box(page, '#board');
  expect(banner.y + banner.height <= b.y || b.y + b.height <= banner.y).toBe(true);
});
