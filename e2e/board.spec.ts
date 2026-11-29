import { expect, test, type Page } from '@playwright/test';
import { tilt, toStrings } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';

const NOW = new Date('2026-11-01T12:00:00Z');
const START = puzzleForDate('2026-11-01').start;
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(NOW);
});

const PALETTE = 'RGBYPOCW';

async function readBoard(page: Page): Promise<string[]> {
  const cells = await page
    .locator('#board .cell')
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.color ?? null));
  const rows: string[] = [];
  for (let r = 0; r < 8; r++) {
    rows.push(
      cells
        .slice(r * 8, r * 8 + 8)
        .map((c) => (c === null ? '.' : PALETTE[Number(c)]))
        .join(''),
    );
  }
  return rows;
}

test('ArrowLeft tilts the board as the engine predicts', async ({ page }) => {
  await page.goto('/');
  expect(await readBoard(page)).toEqual(toStrings(START));
  await page.keyboard.press('ArrowLeft');
  expect(await readBoard(page)).toEqual(toStrings(tilt(START, 'left')));
  const shot = process.env.SCREENSHOT;
  if (shot) await page.screenshot({ path: shot });
});

test('swipe up tilts at 375px with no horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const box = await page.locator('#board').boundingBox();
  if (!box) throw new Error('board not visible');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 100, { steps: 5 });
  await page.mouse.up();
  expect(await readBoard(page)).toEqual(toStrings(tilt(START, 'up')));
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
  const shot = process.env.SCREENSHOT_MOBILE;
  if (shot) await page.screenshot({ path: shot });
});
