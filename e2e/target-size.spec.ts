import { expect, test } from '@playwright/test';

// T-041: the target preview is legible (cells ≥ 20px desktop, ≥ 16px phone), TILTS/PAR sit
// directly beside it in one row with no dead space in the card, and 1280×800 still fits.
for (const [w, h, min] of [[1280, 800, 20], [1920, 1080, 20], [375, 812, 16]] as const) {
  test(`target card at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    const box = async (sel: string) => {
      const b = await page.locator(sel).first().boundingBox();
      if (!b) throw new Error(`no box for ${sel}`);
      return b;
    };
    const cell = await box('#target > *');
    expect(cell.width).toBeGreaterThanOrEqual(min);

    const hud = await box('.hud');
    const target = await box('#target');
    const scores = await box('.scores');
    // Same row: scores start right of the target and overlap it vertically.
    expect(scores.x).toBeGreaterThanOrEqual(target.x + target.width);
    expect(scores.y).toBeLessThan(target.y + target.height);
    expect(scores.y + scores.height).toBeGreaterThan(target.y);
    // Nothing wraps or overflows the card.
    expect(scores.x + scores.width).toBeLessThanOrEqual(hud.x + hud.width);
    expect(await page.locator('.hud').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    // No dead space: target→scores is just the flex gap, and the card hugs its content
    // on the right (only its padding left over).
    expect(scores.x - (target.x + target.width)).toBeLessThanOrEqual(24);
    expect(hud.x + hud.width - (scores.x + scores.width)).toBeLessThanOrEqual(24);

    if (w === 1280) {
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(h);
    }
  });
}
