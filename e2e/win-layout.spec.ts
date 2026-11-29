import { expect, test } from '@playwright/test';
import { equals, tilt } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
const SIZES = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'mobile', width: 375, height: 812 },
  { name: 'mid', width: 1000, height: 800 },
  { name: 'narrow-wide', width: 900, height: 800 },
];

for (const size of SIZES) {
  test(`board stays put when winning at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.clock.setFixedTime(new Date('2026-11-10T12:00:00Z'));
    const p = puzzleForDate('2026-11-10');
    let b = p.start;
    let n = 0;
    for (const d of p.scramble) {
      b = tilt(b, d);
      n++;
      if (equals(b, p.target)) break;
    }
    await page.goto('/');
    const board = page.locator('#board');
    for (const d of p.scramble.slice(0, n - 1)) await page.keyboard.press(KEYS[d]);
    await expect(page.locator('#win')).toBeHidden();
    const before = await board.boundingBox();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await page.keyboard.press(KEYS[p.scramble[n - 1]]);
    await expect(page.locator('#win')).toBeVisible();
    const after = await board.boundingBox();
    expect(after).toEqual(before);
    if (!after) throw new Error('no board box');
    expect(after.x).toBeGreaterThanOrEqual(0);
    expect(after.y).toBeGreaterThanOrEqual(0);
    expect(after.x + after.width).toBeLessThanOrEqual(size.width);
    expect(after.y + after.height).toBeLessThanOrEqual(size.height);
    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollW).toBeLessThanOrEqual(size.width);
    // T-020: the win outline (4px + 3px offset) must not be clipped by the viewport edge.
    expect(after.y - 7).toBeGreaterThanOrEqual(0);
    expect(after.y + after.height + 7).toBeLessThanOrEqual(size.height);
    {
      // T-042: also at mobile widths, Share must be fully on screen without scrolling.
      // T-020: Share must be visible without scrolling. boundingBox is viewport-relative,
      // so also require that winning did not scroll the page.
      expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
      const share = await page.locator('#share').boundingBox();
      if (!share) throw new Error('no share box');
      expect(share.x).toBeGreaterThanOrEqual(0);
      expect(share.y).toBeGreaterThanOrEqual(0);
      expect(share.x + share.width).toBeLessThanOrEqual(size.width);
      expect(share.y + share.height).toBeLessThanOrEqual(size.height);
      // T-046: the whole win panel (stats labels, bottom edge) clears the fold, with a little breathing room.
      const win = await page.locator('#win').boundingBox();
      if (!win) throw new Error('no win box');
      // T-051: allow up to 2px of cross-browser font-metric difference (Firefox lands 1px past 8px).
      expect(win.y + win.height + 8).toBeLessThanOrEqual(size.height + 2);
    }
    const dir = process.env.SCREENSHOT_DIR;
    if (dir) await page.screenshot({ path: `${dir}/after-${size.name}.png` });
  });
}
