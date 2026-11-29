import { expect, test } from '@playwright/test';
import { equals, tilt, type Direction } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
const TODAY = '2026-11-10';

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

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${TODAY}T12:00:00Z`));
});

test('?date= shows that puzzle; prev/next change puzzle and URL', async ({ page }) => {
  await page.goto('/?date=2026-11-05');
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #5');
  await expect(page.locator('#par')).toHaveText(String(puzzleForDate('2026-11-05').par));
  const shot = process.env.SCREENSHOT_DAYS;
  if (shot) await page.screenshot({ path: shot });
  await page.locator('#next-day').click();
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #6');
  await expect(page).toHaveURL(/\?date=2026-11-06$/);
  await expect(page.locator('#announce')).toContainText('Tilt #6');
  await page.locator('#prev-day').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #4');
  await expect(page).toHaveURL(/\?date=2026-11-04$/);
});

test('switching day keeps each day\'s progress for the session', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowUp');
  const cells = () => page.locator('#board > *').evaluateAll((els) => els.map((e) => e.textContent));
  const board = await cells();
  await expect(page.locator('#moves')).toHaveText('2');
  await page.locator('#prev-day').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#moves')).toHaveText('0');
  // Decision T-022: arrows are ignored while a button has focus, so return to the board first.
  await page.locator('#board').focus();
  await page.keyboard.press('ArrowDown');
  await page.locator('#next-day').click();
  await expect(page.locator('#moves')).toHaveText('2');
  await expect(page.locator('#undo')).toBeEnabled();
  expect(await cells()).toEqual(board);
  const shot = process.env.SCREENSHOT_RESTORE;
  if (shot) await page.screenshot({ path: shot });
  await page.locator('#prev-day').click();
  await expect(page.locator('#moves')).toHaveText('1');
});

test('next is disabled on today; invalid and future dates fall back to today', async ({ page }) => {
  for (const q of ['?date=nope', '?date=2026-02-30', '?date=2030-01-01']) {
    await page.goto(`/${q}`);
    await expect(page.locator('#puzzle-no')).toHaveText('Tilt #10 · 10 Nov');
    await expect(page.locator('#next-day')).toBeDisabled();
  }
});

test('dates before launch fall back to today', async ({ page }) => {
  for (const q of ['?date=2026-10-31', '?date=2025-01-01']) {
    await page.goto(`/${q}`);
    await expect(page.locator('#puzzle-no')).toHaveText('Tilt #10 · 10 Nov');
  }
});

test('on launch day Previous day is disabled', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-01T12:00:00Z'));
  await page.goto('/');
  await expect(page.locator('#puzzle-no')).toHaveText('Tilt #1 · 1 Nov');
  await expect(page.locator('#prev-day')).toBeDisabled();
  const shot = process.env.SCREENSHOT_LAUNCH;
  if (shot) await page.screenshot({ path: shot });
});

test('Previous day stops at #1', async ({ page }) => {
  await page.goto('/?date=2026-11-02');
  await expect(page.locator('#prev-day')).toBeEnabled();
  await page.locator('#prev-day').click();
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #1');
  await expect(page.locator('#prev-day')).toBeDisabled();
});

test('pre-launch preview of today still works', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-10-20T12:00:00Z'));
  await page.goto('/');
  await expect(page.locator('#puzzle-no')).toContainText('Preview · launches 1 Nov');
  await expect(page.locator('#prev-day')).toBeDisabled();
});

test('winning a non-today puzzle leaves stats unchanged', async ({ page }) => {
  const date = '2026-11-03';
  await page.goto(`/?date=${date}`);
  const before = await page.evaluate(() => localStorage.getItem('tilt.stats.v1'));
  const moves = solution(date);
  for (const d of moves) await page.keyboard.press(KEYS[d]);
  await expect(page.locator('#status')).toContainText('Solved');
  expect(await page.evaluate(() => localStorage.getItem('tilt.stats.v1'))).toBe(before);
  await expect(page.locator('#stat-played')).toHaveText('0');
});
