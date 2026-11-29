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

test('an open tab keeps its puzzle across midnight UTC; a reload shows the new day', async ({ page }) => {
  await page.clock.install({ time: new Date(`${DAY}T23:59:30Z`) });
  await page.goto('/');
  const dayLabel = puzzleLabel(puzzleForDate(DAY));
  const nextLabel = puzzleLabel(puzzleForDate(NEXT));
  await expect(page.locator('#puzzle-no')).toContainText(dayLabel);
  await expect(page.locator('#puzzle-no')).not.toContainText('practice');

  // Cross midnight with the page left open: 23:59:30 → 00:00:30.
  await page.clock.runFor(60_000);
  expect(await page.evaluate(() => new Date().toISOString())).toMatch(new RegExp(`^${NEXT}T00:00:3`));

  // Observed behaviour: nothing changes. Same puzzle, no "practice" tag, no notice, Next disabled.
  await expect(page.locator('#puzzle-no')).toContainText(dayLabel);
  await expect(page.locator('#puzzle-no')).not.toContainText('practice');
  await expect(page.locator('#next-day')).toBeDisabled();

  // Solving it now still counts, as a win for the puzzle's own day (the day the tab was opened).
  await solve(page, DAY);
  await expect(page.locator('#stat-played')).toHaveText('1');
  await expect(page.locator('#stat-streak')).toHaveText('1');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('tilt.stats.v1') ?? '{}'));
  expect(stored.lastDate).toBe(DAY);

  // A reload picks up the new day, unsolved, and the late win keeps the streak alive.
  await page.reload();
  await expect(page.locator('#puzzle-no')).toContainText(nextLabel);
  await expect(page.locator('#win')).toBeHidden();
  await expect(page.locator('#moves')).toHaveText('0');
  await solve(page, NEXT);
  await expect(page.locator('#stat-streak')).toHaveText('2');
  await expect(page.locator('#stat-played')).toHaveText('2');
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
