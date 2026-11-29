import { expect, test } from '@playwright/test';
import { equals, tilt } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';
import { grantClipboard } from './clipboard';

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
const DATE = '2026-11-10';

function solution(): (keyof typeof KEYS)[] {
  const p = puzzleForDate(DATE);
  let b = p.start;
  const out: (keyof typeof KEYS)[] = [];
  for (const d of p.scramble) {
    b = tilt(b, d);
    out.push(d);
    if (equals(b, p.target)) break;
  }
  return out;
}

test('solved today stays solved after reload, with stats and Share', async ({ page, context, browserName }) => {
  await grantClipboard(context, browserName);
  await page.clock.setFixedTime(new Date(`${DATE}T12:00:00Z`));
  await page.goto('/');
  const moves = solution();
  for (const d of moves) await page.keyboard.press(KEYS[d]);
  await expect(page.locator('#win')).toBeVisible();
  const before = process.env.SCREENSHOT_RELOAD;
  await page.reload();
  await expect(page.locator('#win')).toBeVisible();
  await expect(page.locator('#stat-played')).toHaveText('1');
  await expect(page.locator('#moves')).toHaveText(String(moves.length));
  await expect(page.locator('#status')).toContainText('Solved in');
  if (before) await page.screenshot({ path: before });
  await page.locator('#share').click();
  await expect(page.locator('#share-msg')).not.toBeEmpty();
  // A tilt on the restored board does not count again.
  await page.locator('#share').evaluate((el) => (el as HTMLElement).blur());
  const boardBefore = await page.locator('#board').innerHTML();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('#moves')).toHaveText(String(moves.length));
  expect(await page.locator('#board').innerHTML()).toBe(boardBefore);
  await page.reload();
  await expect(page.locator('#stat-played')).toHaveText('1');
  await expect(page.locator('#moves')).toHaveText(String(moves.length));
});

test('Stats button opens the stats dialog on an unsolved day', async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${DATE}T12:00:00Z`));
  await page.addInitScript(() => {
    localStorage.setItem(
      'tilt.stats.v1',
      JSON.stringify({ played: 3, winsAtPar: 2, streak: 1, lastDate: '2026-11-09', lastMoves: 5 }),
    );
  });
  await page.goto('/');
  await expect(page.locator('#win')).toBeHidden();
  await page.getByRole('button', { name: 'Stats' }).click();
  const dlg = page.getByRole('dialog', { name: 'Stats' });
  await expect(dlg).toBeVisible();
  await expect(page.locator('#dlg-played')).toHaveText('3');
  await expect(page.locator('#dlg-streak')).toHaveText('1');
  const shot = process.env.SCREENSHOT_DIALOG;
  if (shot) await page.screenshot({ path: shot });
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
});
