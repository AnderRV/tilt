import { expect, test } from '@playwright/test';
import { puzzleForDate } from '../src/engine/daily';
import { solve } from '../src/engine/solver';

test('shows the day’s par (true minimum tilts)', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-01T12:00:00Z'));
  await page.goto('/');
  const shot = process.env.SCREENSHOT_PAR;
  if (shot) await page.screenshot({ path: shot });
  const p = puzzleForDate('2026-11-01');
  await expect(page.locator('#par')).toHaveText(String(solve(p.start, p.target)));
});
