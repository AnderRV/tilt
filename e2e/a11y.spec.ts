import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { equals, tilt } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
const DATE = '2026-11-01';

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(`${DATE}T12:00:00Z`));
  await page.goto('/');
});

const solved = (n: number) => `Solved in ${n} ${n === 1 ? 'tilt' : 'tilts'}!`;

const axeCheck = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  const report = bad.map((v) => `${v.id}: ${v.help} [${v.nodes.map((n) => n.target.join(' ')).join(', ')}]`);
  expect(report).toEqual([]);
};

test('axe reports no serious or critical violations', async ({ page }) => {
  await axeCheck(page);
  await page.keyboard.press('ArrowLeft');
  await axeCheck(page);
});

test('full puzzle playable with keyboard only, with focus and live announcements', async ({ page }) => {
  const p = puzzleForDate(DATE);
  let b = p.start;
  let n = 0;
  for (const d of p.scramble) {
    b = tilt(b, d);
    n++;
    if (equals(b, p.target)) break;
  }
  // The board takes focus on load and is in the tab order, so no mouse is ever needed.
  await expect(page.locator('#board')).toBeFocused();
  await expect(page.locator('#board')).toHaveAttribute('tabindex', '0');
  const outline = await page.locator('#board').evaluate((e) => getComputedStyle(e).outlineStyle);
  expect(outline).not.toBe('none');
  const shot = process.env.SCREENSHOT_FOCUS;
  if (shot) await page.screenshot({ path: shot });

  const dirs = p.scramble.slice(0, n);
  await page.keyboard.press(KEYS[dirs[0]]);
  await expect(page.locator('#announce')).toHaveText(`Tilted ${dirs[0]}. ${n === 1 ? solved(1) : '1 tilt.'}`);
  for (const d of dirs.slice(1)) await page.keyboard.press(KEYS[d]);
  await expect(page.locator('#announce')).toHaveText(`Tilted ${dirs[n - 1]}. ${solved(n)}`);
  await expect(page.locator('#status')).toHaveText(solved(n));
  await expect(page.locator('body')).toHaveClass(/won/);
  await expect(page.locator('#board')).toBeFocused();
  const wonOutline = await page.locator('#board').evaluate((e) => getComputedStyle(e).outlineStyle);
  expect(wonOutline).not.toBe('none');
  await axeCheck(page);

  const grey = process.env.SCREENSHOT_GREY;
  if (grey) {
    await page.addStyleTag({ content: 'html { filter: grayscale(1); }' });
    await page.screenshot({ path: grey, fullPage: true });
    await page.locator('#target').screenshot({ path: grey.replace(/\.png$/, '-target.png'), scale: 'device' });
  }
});

test('tiles and target carry a distinct symbol per colour', async ({ page }) => {
  for (const scope of ['#board', '#target']) {
    const pairs = await page.locator(`${scope} .tile`).evaluateAll((els) =>
      els.map((e) => `${(e as HTMLElement).dataset.color}:${e.querySelector('.sym')?.textContent ?? ''}`),
    );
    const byColor = new Map<string, string>();
    for (const p of pairs) {
      const [c, s] = p.split(':');
      expect(s).not.toBe('');
      if (byColor.has(c)) expect(byColor.get(c)).toBe(s);
      byColor.set(c, s);
    }
    expect(new Set(byColor.values()).size).toBe(byColor.size);
  }
});
