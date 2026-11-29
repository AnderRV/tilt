import { expect, test, type Page } from '@playwright/test';
import { equals, tilt } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';
import { grantClipboard } from './clipboard';

// T-056: private or locked-down browsing, simulated in every engine.
// Start as a first-time visitor so the help dialog shows and must close without storage.
test.use({ storageState: { cookies: [], origins: [] } });

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;

const FAILURES: Record<string, (page: Page) => Promise<unknown>> = {
  // Safari private mode / blocked site data: touching `localStorage` itself throws.
  'localStorage access throws': (page) =>
    page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError');
        },
      });
    }),
  // Old Safari private mode / full disk: reads work, every write throws a quota error.
  'setItem throws a quota error': (page) =>
    page.addInitScript(() => {
      Storage.prototype.setItem = function () {
        throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
      };
    }),
};

for (const [name, install] of Object.entries(FAILURES)) {
  test(`${name}: loads, help closes, plays, wins and shares`, async ({ page, context, browserName }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await grantClipboard(context, browserName);
    await install(page);
    await page.clock.setFixedTime(new Date('2026-11-01T12:00:00Z'));
    const p = puzzleForDate('2026-11-01');
    let b = p.start;
    let n = 0;
    for (const d of p.scramble) {
      b = tilt(b, d);
      n++;
      if (equals(b, p.target)) break;
    }

    await page.goto('/');
    // Prove the simulated failure is in force in this engine.
    const writeFails = await page.evaluate(() => {
      try {
        localStorage.setItem('tilt.probe', '1');
        return false;
      } catch {
        return true;
      }
    });
    expect(writeFails).toBe(true);
    await expect(page.locator('#puzzle-no')).toHaveText('Tilt #1 · 1 Nov');
    const dlg = page.getByRole('dialog', { name: 'How to play' });
    await expect(dlg).toBeVisible();
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await expect(dlg).toBeHidden();
    await expect(page.locator('#board')).toBeFocused();

    for (const d of p.scramble.slice(0, n)) await page.keyboard.press(KEYS[d]);
    await expect(page.locator('#status')).toHaveText(`Solved in ${n} ${n === 1 ? 'tilt' : 'tilts'}!`);
    await expect(page.locator('#win')).toBeVisible();
    await expect(page.locator('#stat-played')).toHaveText('1');

    await page.locator('#share').click();
    await expect(page.locator('#share-msg')).toHaveText('Copied!');
    expect(errors).toEqual([]);
  });
}
