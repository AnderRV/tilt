import { expect, test } from '@playwright/test';

const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

test('arrow keys do not tilt while "Previous day" has focus', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-06-01T12:00:00Z'));
  await page.goto('/');
  await expect(page.locator('#prev-day')).toBeEnabled();
  await page.locator('#prev-day').focus();
  for (const k of ARROWS) await page.keyboard.press(k);
  await expect(page.locator('#moves')).toHaveText('0');
  await expect(page.locator('#prev-day')).toBeFocused();
});

test('clicking a button returns focus to the board so arrows tilt', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-06-01T12:00:00Z'));
  await page.goto('/');
  await page.locator('#prev-day').click();
  await expect(page.locator('#prev-day')).not.toBeFocused();
  let moved = false;
  for (const k of ARROWS) {
    await page.keyboard.press(k);
    if ((await page.locator('#moves').textContent()) !== '0') {
      moved = true;
      break;
    }
  }
  expect(moved).toBe(true);
});
