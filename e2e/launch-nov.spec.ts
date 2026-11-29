import { expect, test } from '@playwright/test';

// T-050: with the real clock on 12 Nov 2026, today is #12 and Previous day reaches #1 without test mode.
test('12 Nov is Tilt #12 and Previous day goes back to #1', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-12T12:00:00Z'));
  await page.goto('/');
  await expect(page.locator('#test-banner')).toHaveCount(0);
  await expect(page.locator('#puzzle-no')).toHaveText('Tilt #12 · 12 Nov');
  const shot = process.env.SCREENSHOT_T050;
  if (shot) await page.screenshot({ path: shot });
  for (let i = 11; i >= 1; i--) {
    await page.locator('#prev-day').click();
    await expect(page.locator('#puzzle-no')).toContainText(`Tilt #${i} `);
  }
  await expect(page.locator('#prev-day')).toBeDisabled();
});
