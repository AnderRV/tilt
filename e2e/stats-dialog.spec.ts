import { expect, test } from '@playwright/test';
import { equals, tilt } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';
import { shareText } from '../src/meta/share';
import { canReadClipboard, grantClipboard } from './clipboard';

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;

// T-040 (decision B): the Stats dialog shows today's result + Share once today is solved.
test('stats dialog hides today before a win and shows result + Share after, also on reload', async ({ page, context, browserName }) => {
  await grantClipboard(context, browserName);
  await page.clock.setFixedTime(new Date('2026-11-01T12:00:00Z'));
  await page.addInitScript(() => localStorage.setItem('tilt.help.seen.v1', '1'));
  const p = puzzleForDate('2026-11-01');
  let b = p.start;
  let n = 0;
  for (const d of p.scramble) {
    b = tilt(b, d);
    n++;
    if (equals(b, p.target)) break;
  }
  await page.goto('/');
  const shot = process.env.SCREENSHOT_STATS_DIALOG;
  await page.locator('#stats-open').click();
  await expect(page.locator('#stats-dialog')).toBeVisible();
  await expect(page.locator('#dlg-today')).toBeHidden();
  if (shot) await page.screenshot({ path: shot.replace('.png', '-unsolved.png') });
  await page.locator('#stats-close').click();

  for (const d of p.scramble.slice(0, n)) await page.keyboard.press(KEYS[d]);
  await expect(page.locator('#win')).toBeVisible();
  await page.reload();
  await page.locator('#stats-open').click();
  await expect(page.locator('#dlg-today')).toBeVisible();
  await expect(page.locator('#dlg-result')).toHaveText(
    `Today: solved in ${n} ${n === 1 ? 'tilt' : 'tilts'}, par ${p.par}.`,
  );
  if (shot) await page.screenshot({ path: shot });
  await page.locator('#dlg-share').click();
  await expect(page.locator('#dlg-share-msg')).toHaveText('Copied!');
  if (canReadClipboard(browserName)) {
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(shareText('Tilt #1', n, p.par));
  }
});
