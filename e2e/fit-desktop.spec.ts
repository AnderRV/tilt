import { expect, test } from '@playwright/test';
import { equals, tilt } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;

// T-023: the whole game fits at 1280x800, with no scroll before, during or after a win.
test('no scroll at 1280x800 through a win', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.clock.setFixedTime(new Date('2026-11-10T12:00:00Z'));
  const p = puzzleForDate('2026-11-10');
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(800);
  await page.locator('#board').focus();
  let b = p.start;
  for (const d of p.scramble) {
    await page.keyboard.press(KEYS[d]);
    b = tilt(b, d);
    if (equals(b, p.target)) break;
  }
  await expect(page.locator('#win')).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(800);
  for (const sel of ['#board', '#share']) {
    const box = await page.locator(sel).boundingBox();
    if (!box) throw new Error(`no box for ${sel}`);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(1280);
    expect(box.y + box.height).toBeLessThanOrEqual(800);
  }
});
