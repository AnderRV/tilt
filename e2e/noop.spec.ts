import { expect, test } from '@playwright/test';

const DATE = '2026-11-01';
const strip = (s: string): string => s.replace(/ ?slide/g, '').replace(/style="[^"]*"/g, '');

test('a second Right tilt moves nothing and does not count', async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${DATE}T12:00:00Z`));
  await page.goto('/');
  const start = await page.locator('#board').innerHTML();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#moves')).toHaveText('1');
  await expect(page.locator('#announce')).toHaveText('Nothing slides');
  await expect(page.locator('#board')).toHaveClass(/bump/);
  await page.keyboard.press('z');
  await expect(page.locator('#moves')).toHaveText('0');
  await expect(page.locator('#undo')).toBeDisabled();
  // Same tiles as the start (slide classes aside).
  expect(strip(await page.locator('#board').innerHTML())).toBe(strip(start));
});
