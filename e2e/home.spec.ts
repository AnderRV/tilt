import { expect, test } from '@playwright/test';

test('shows the Tilt heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Tilt' })).toBeVisible();
  const shot = process.env.SCREENSHOT;
  if (shot) await page.screenshot({ path: shot });
});
