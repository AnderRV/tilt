import { expect, test } from '@playwright/test';
import { equals, tilt } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';
import { shareText } from '../src/meta/share';
import { canReadClipboard, grantClipboard } from './clipboard';

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;

test('winning shows stats and Share copies the result text', async ({ page, context, browserName }) => {
  await grantClipboard(context, browserName);
  await page.clock.setFixedTime(new Date('2026-11-01T12:00:00Z'));
  const p = puzzleForDate('2026-11-01');
  let b = p.start;
  let n = 0;
  for (const d of p.scramble) {
    b = tilt(b, d);
    n++;
    if (equals(b, p.target)) break;
  }
  await page.goto('/');
  await expect(page.locator('#win')).toBeHidden();
  for (const d of p.scramble.slice(0, n)) await page.keyboard.press(KEYS[d]);
  await expect(page.locator('#win')).toBeVisible();
  await expect(page.locator('#stat-played')).toHaveText('1');
  await expect(page.locator('#stat-par')).toHaveText(n <= p.par ? '1' : '0');
  await expect(page.locator('#stat-streak')).toHaveText('1');
  await page.locator('#share').click();
  await expect(page.locator('#share-msg')).toHaveText('Copied!');
  if (canReadClipboard(browserName)) {
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toBe(shareText('Tilt #1', n, p.par));
  }
  const shot = process.env.SCREENSHOT_WIN_STATS;
  if (shot) await page.screenshot({ path: shot, fullPage: true });
});
