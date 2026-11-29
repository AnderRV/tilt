import { expect, test } from '@playwright/test';
import { equals, tilt } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;

test('playing the daily scramble shows the win and the puzzle number', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-01T12:00:00Z'));
  const p = puzzleForDate('2026-11-01');
  // Moves until the scramble first reaches the target (it may hit it early).
  let b = p.start;
  let n = 0;
  for (const d of p.scramble) {
    b = tilt(b, d);
    n++;
    if (equals(b, p.target)) break;
  }
  await page.goto('/');
  await expect(page.locator('#puzzle-no')).toHaveText('Tilt #1 · 1 Nov');
  await expect(page.locator('#target .tile')).not.toHaveCount(0);
  await expect(page.locator('#moves')).toHaveText('0');
  const shot = process.env.SCREENSHOT_TARGET;
  if (shot) await page.screenshot({ path: shot });
  for (const d of p.scramble.slice(0, n)) await page.keyboard.press(KEYS[d]);
  await expect(page.locator('#moves')).toHaveText(String(n));
  await expect(page.locator('#status')).toHaveText(`Solved in ${n} ${n === 1 ? 'tilt' : 'tilts'}!`);
  const winShot = process.env.SCREENSHOT_WIN;
  if (winShot) await page.screenshot({ path: winShot });
});

test('before launch shows the preview label', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-10-20T12:00:00Z'));
  await page.goto('/');
  await expect(page.locator('#puzzle-no')).toContainText('Preview · launches 1 Nov');
  const shot = process.env.SCREENSHOT_PRELAUNCH;
  if (shot) await page.screenshot({ path: shot });
});
