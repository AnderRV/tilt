import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

const DATE = '2026-11-01';

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${DATE}T12:00:00Z`));
});

test('first visit shows How to play; closing it is remembered; "?" reopens it', async ({ page }) => {
  await page.goto('/');
  const dlg = page.getByRole('dialog', { name: 'How to play' });
  await expect(dlg).toBeVisible();
  // Modal: arrows do not tilt the board underneath.
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#moves')).toHaveText('0');

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);

  const shot = process.env.SCREENSHOT_HELP;
  if (shot) await page.screenshot({ path: shot });

  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  await expect(page.locator('#board')).toBeFocused();
  // T-044: the dialog hides (and focus returns to the board) before its async `close` event
  // stores the seen flag; reloading before that write lands re-shows the dialog.
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('tilt.help.seen.v1')))
    .toBe('1');

  await page.reload();
  await expect(page.locator('#board')).toBeVisible();
  await expect(dlg).toBeHidden();

  await page.getByRole('button', { name: 'How to play' }).click();
  await expect(dlg).toBeVisible();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(dlg).toBeHidden();
});

test('demo tiles use the same tile class, colour and glyph styling as board tiles', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('.help-demo .tile');
  await expect(demo).toHaveCount(3);
  for (const el of await demo.all()) {
    await expect(el).toHaveClass(/\bcell tile c\d\b/);
    await expect(el.locator('.sym')).not.toBeEmpty();
  }
  const bg = (sel: string) =>
    page.locator(sel).first().evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(await bg('.help-demo')).toBe(await bg('#board'));
});

test('help describes par as the minimum, not "a good solve" (T-048)', async ({ page }) => {
  await page.goto('/');
  const dlg = page.getByRole('dialog', { name: 'How to play' });
  await expect(dlg).toBeVisible();
  await expect(dlg).not.toContainText('a good solve');
  await expect(dlg).toContainText('Par is the fewest tilts possible.');
});

test('without storage the game still loads and the dialog closes', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.goto('/');
  const dlg = page.getByRole('dialog', { name: 'How to play' });
  await expect(dlg).toBeVisible();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(dlg).toBeHidden();
  await expect(page.locator('#board')).toBeFocused();
});
