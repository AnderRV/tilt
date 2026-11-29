import { expect, test } from '@playwright/test';
import { equals, tilt, type Direction } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;

function solution(date: string): Direction[] {
  const p = puzzleForDate(date);
  let b = p.start;
  const out: Direction[] = [];
  for (const d of p.scramble) {
    b = tilt(b, d);
    out.push(d);
    if (equals(b, p.target)) break;
  }
  return out;
}

// Real clock is before launch: only ?today= can make Tilt #10 appear.
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-10-20T12:00:00Z'));
});

test('?today= plays past games and keeps the param while navigating', async ({ page }) => {
  await page.goto('/?today=2026-11-10');
  await expect(page.locator('#test-banner')).toHaveText('Test mode · pretending today is 2026-11-10');
  await expect(page.locator('#puzzle-no')).toHaveText('Tilt #10 · 10 Nov');
  const shot = process.env.SCREENSHOT_TESTMODE;
  if (shot) await page.screenshot({ path: shot });
  for (let i = 9; i >= 1; i--) {
    await page.locator('#prev-day').click();
    await expect(page.locator('#puzzle-no')).toContainText(`Tilt #${i} `);
  }
  await expect(page.locator('#prev-day')).toBeDisabled();
  await expect(page).toHaveURL(/today=2026-11-10/);
  for (let i = 2; i <= 10; i++) await page.locator('#next-day').click();
  await expect(page.locator('#puzzle-no')).toHaveText('Tilt #10 · 10 Nov');
  await expect(page.locator('#next-day')).toBeDisabled();
  await expect(page).toHaveURL(/\?today=2026-11-10$/);
});

test('?today= composes with ?date=', async ({ page }) => {
  await page.goto('/?today=2026-11-10&date=2026-11-04');
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #4');
});

test('winning in test mode leaves stats unchanged', async ({ page }) => {
  await page.goto('/');
  const seeded = JSON.stringify({ played: 3, winsAtPar: 2, streak: 1, lastDate: '2026-10-19', lastMoves: 5 });
  await page.evaluate((v) => localStorage.setItem('tilt.stats.v1', v), seeded);
  await page.goto('/?today=2026-11-10');
  for (const d of solution('2026-11-10')) await page.keyboard.press(KEYS[d]);
  await expect(page.locator('#status')).toContainText('Solved');
  expect(await page.evaluate(() => localStorage.getItem('tilt.stats.v1'))).toBe(seeded);
});

test('invalid ?today= is ignored', async ({ page }) => {
  for (const q of ['?today=nope', '?today=2026-02-30']) {
    await page.goto(`/${q}`);
    await expect(page.locator('#test-banner')).toHaveCount(0);
    await expect(page.locator('#puzzle-no')).toContainText('Preview · launches 1 Nov');
  }
});
