import { expect, test, type Page } from '@playwright/test';
import { equals, tilt } from '../src/engine/board';
import { puzzleForDate, puzzleLabel } from '../src/engine/daily';

// T-055: what a player sees around midnight UTC, and streaks across real consecutive days.

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;

function solution(date: string): (keyof typeof KEYS)[] {
  const p = puzzleForDate(date);
  let b = p.start;
  const out: (keyof typeof KEYS)[] = [];
  for (const d of p.scramble) {
    b = tilt(b, d);
    out.push(d);
    if (equals(b, p.target)) break;
  }
  return out;
}

async function solve(page: Page, date: string): Promise<void> {
  for (const d of solution(date)) await page.keyboard.press(KEYS[d]);
  await expect(page.locator('#win')).toBeVisible();
}

const DAY = '2026-11-20';
const NEXT = '2026-11-21';

test('across midnight UTC an open tab keeps its puzzle and offers the new one (T-058, B)', async ({ page }) => {
  await page.clock.install({ time: new Date(`${DAY}T23:59:30Z`) });
  await page.goto('/');
  const dayLabel = puzzleLabel(puzzleForDate(DAY));
  const nextLabel = puzzleLabel(puzzleForDate(NEXT));
  await expect(page.locator('#puzzle-no')).toContainText(dayLabel);
  await expect(page.locator('#puzzle-no')).not.toContainText('practice');
  await expect(page.locator('#new-day')).toBeHidden();

  // Cross midnight with the page left open: 23:59:30 → 00:00:30.
  await page.clock.runFor(60_000);
  expect(await page.evaluate(() => new Date().toISOString())).toMatch(new RegExp(`^${NEXT}T00:00:3`));

  // The notice appears; the current game is untouched: same puzzle, no "practice" tag, Next disabled.
  await expect(page.locator('#new-day')).toBeVisible();
  await expect(page.locator('#new-day')).toContainText('A new puzzle is available');
  // On screen even where the page has scrolled to the focused board (phones).
  await expect(page.locator('#new-day')).toBeInViewport();
  await expect(page.locator('#puzzle-no')).toContainText(dayLabel);
  await expect(page.locator('#puzzle-no')).not.toContainText('practice');
  await expect(page.locator('#next-day')).toBeDisabled();

  // Solving it now still counts, as a win for the puzzle's own day (the day the tab was opened).
  await solve(page, DAY);
  await expect(page.locator('#stat-played')).toHaveText('1');
  await expect(page.locator('#stat-streak')).toHaveText('1');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('tilt.stats.v1') ?? '{}'));
  expect(stored.lastDate).toBe(DAY);
  await expect(page.locator('#new-day')).toBeVisible();

  // The notice's button loads the new day, unsolved, and the late win keeps the streak alive.
  await page.getByRole('button', { name: 'Play it' }).click();
  await expect(page.locator('#puzzle-no')).toContainText(nextLabel);
  await expect(page.locator('#puzzle-no')).not.toContainText('practice');
  await expect(page.locator('#new-day')).toBeHidden();
  await expect(page.locator('#win')).toBeHidden();
  await expect(page.locator('#moves')).toHaveText('0');
  await solve(page, NEXT);
  await expect(page.locator('#stat-streak')).toHaveText('2');
  await expect(page.locator('#stat-played')).toHaveText('2');
});

async function setVisibility(page: Page, state: 'hidden' | 'visible'): Promise<void> {
  await page.evaluate((s) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => s });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => s === 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);
}

test('a tab hidden across midnight shows the notice when it becomes visible again', async ({ page }) => {
  const PRACTICE = '2026-11-19';
  await page.clock.install({ time: new Date(`${DAY}T23:59:30Z`) });
  // Start on a practice day, so the button must also drop ?date=.
  await page.goto(`/?date=${PRACTICE}`);
  await expect(page.locator('#puzzle-no')).toContainText('practice');
  // A suspended background tab: the clock jumps past midnight without any timer firing.
  await setVisibility(page, 'hidden');
  await page.clock.setSystemTime(new Date(`${NEXT}T07:00:00Z`));
  await expect(page.locator('#new-day')).toBeHidden();

  await setVisibility(page, 'visible');
  await expect(page.locator('#new-day')).toBeVisible();
  // The game in progress is untouched.
  await expect(page.locator('#puzzle-no')).toContainText(puzzleLabel(puzzleForDate(PRACTICE)));

  await page.getByRole('button', { name: 'Play it' }).click();
  await expect(page.locator('#puzzle-no')).toContainText(puzzleLabel(puzzleForDate(NEXT)));
  await expect(page.locator('#puzzle-no')).not.toContainText('practice');
  expect(new URL(page.url()).searchParams.has('date')).toBe(false);
  await expect(page.locator('#new-day')).toBeHidden();
});

test('test mode (?today=) never shows the new-day notice', async ({ page }) => {
  await page.clock.install({ time: new Date(`${DAY}T23:59:30Z`) });
  await page.goto(`/?today=${DAY}`);
  await page.clock.runFor(60_000);
  await expect(page.locator('#test-banner')).toBeVisible();
  await expect(page.locator('#new-day')).toBeHidden();
});

test('streak across real days: win, next day win, skip a day, win → 1, 2, 1', async ({ page }) => {
  const days = ['2026-11-22', '2026-11-23', '2026-11-25'];
  const expected = [
    { streak: '1', played: '1' },
    { streak: '2', played: '2' },
    { streak: '1', played: '3' },
  ];
  await page.clock.setFixedTime(new Date(`${days[0]}T12:00:00Z`));
  await page.goto('/');
  for (let i = 0; i < days.length; i++) {
    if (i > 0) {
      await page.clock.setFixedTime(new Date(`${days[i]}T12:00:00Z`));
      await page.reload();
    }
    await expect(page.locator('#puzzle-no')).toContainText(puzzleLabel(puzzleForDate(days[i])));
    await expect(page.locator('#win')).toBeHidden();
    // Before winning, the Stats dialog shows the streak as of today (0 after a missed day).
    if (i === 2) {
      await page.getByRole('button', { name: 'Stats' }).click();
      await expect(page.locator('#dlg-streak')).toHaveText('0');
      await expect(page.locator('#dlg-played')).toHaveText('2');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog', { name: 'Stats' })).toBeHidden();
      // The async `close` event hands focus back to the board; arrows on a focused button are ignored.
      await expect(page.locator('#board')).toBeFocused();
    }
    await solve(page, days[i]);
    await expect(page.locator('#stat-streak')).toHaveText(expected[i].streak);
    await expect(page.locator('#stat-played')).toHaveText(expected[i].played);
    // Reloading the same day neither re-counts nor changes the streak.
    await page.reload();
    await expect(page.locator('#win')).toBeVisible();
    await expect(page.locator('#stat-streak')).toHaveText(expected[i].streak);
    await expect(page.locator('#stat-played')).toHaveText(expected[i].played);
  }
});
