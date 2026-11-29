import { expect, test } from '@playwright/test';
import { equals, tilt, type Direction } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
const DATE = '2026-11-01';

function solution(): Direction[] {
  const p = puzzleForDate(DATE);
  let b = p.start;
  const out: Direction[] = [];
  for (const d of p.scramble) {
    b = tilt(b, d);
    out.push(d);
    if (equals(b, p.target)) break;
  }
  return out;
}

/** A first tilt that does not already solve the puzzle and actually moves something. */
function wrongTilt(first: Direction): Direction {
  const p = puzzleForDate(DATE);
  const all: Direction[] = ['up', 'down', 'left', 'right'];
  return all.find((d) => d !== first && !equals(tilt(p.start, d), p.start))!;
}

test('wrong tilt, undo, then play the solution and win', async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${DATE}T12:00:00Z`));
  await page.goto('/');
  const sol = solution();
  await expect(page.locator('#undo')).toBeDisabled();
  await page.keyboard.press(KEYS[wrongTilt(sol[0]!)]);
  await expect(page.locator('#moves')).toHaveText('1');
  await page.keyboard.press('z');
  await expect(page.locator('#moves')).toHaveText('0');
  await expect(page.locator('#announce')).toHaveText('Undid last tilt. 0 tilts.');
  for (const d of sol) await page.keyboard.press(KEYS[d]);
  const n = sol.length;
  await expect(page.locator('#status')).toHaveText(`Solved in ${n} ${n === 1 ? 'tilt' : 'tilts'}!`);
});

test('undo and restart buttons work by mouse and keys', async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${DATE}T12:00:00Z`));
  await page.goto('/');
  const w = wrongTilt(solution()[0]!);
  await page.keyboard.press(KEYS[w]);
  await page.keyboard.press(KEYS[w === 'up' ? 'down' : 'up']);
  await expect(page.locator('#moves')).toHaveText('2');
  await page.locator('#undo').click();
  await expect(page.locator('#moves')).toHaveText('1');
  await page.keyboard.press('Backspace');
  await expect(page.locator('#moves')).toHaveText('0');
  await page.keyboard.press(KEYS[w]);
  await page.locator('#restart').click();
  await expect(page.locator('#moves')).toHaveText('0');
  await expect(page.locator('#announce')).toHaveText('Restarted. 0 tilts.');
  await page.keyboard.press(KEYS[w]);
  await page.keyboard.press('r');
  await expect(page.locator('#moves')).toHaveText('0');
  await page.keyboard.press(KEYS[w]);
  const shot = process.env.SCREENSHOT_CONTROLS;
  if (shot) await page.screenshot({ path: shot, fullPage: true });
});
