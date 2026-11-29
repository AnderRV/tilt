import { test, expect } from '@playwright/test';

test('head has title, description, icons, manifest and share tags whose files are served', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Tilt/);
  const head = page.locator('head');
  const content = async (sel: string) => (await head.locator(sel).getAttribute('content')) ?? '';
  expect((await content('meta[name="description"]')).length).toBeGreaterThan(40);
  expect(await content('meta[name="theme-color"]')).toMatch(/^#/);
  expect(await content('meta[property="og:title"]')).toContain('Tilt');
  expect(await content('meta[property="og:description"]')).not.toBe('');
  expect(await content('meta[name="twitter:card"]')).toBe('summary_large_image');

  const refs = [
    await head.locator('link[rel="icon"][type="image/svg+xml"]').getAttribute('href'),
    await head.locator('link[rel="icon"][type="image/png"]').getAttribute('href'),
    await head.locator('link[rel="apple-touch-icon"]').getAttribute('href'),
    await head.locator('link[rel="manifest"]').getAttribute('href'),
    await content('meta[property="og:image"]'),
    await content('meta[name="twitter:image"]'),
    await content('meta[property="og:url"]'),
  ];
  for (const ref of refs) {
    expect(ref, 'reference must be relative').not.toMatch(/^https?:/);
    const res = await request.get(new URL(ref!, page.url()).href);
    expect(res.status(), ref!).toBe(200);
  }

  const manifest = await (await request.get(new URL('manifest.webmanifest', page.url()).href)).json();
  for (const icon of manifest.icons) {
    expect((await request.get(new URL(icon.src, page.url()).href)).status(), icon.src).toBe(200);
  }

  const og = await request.get(new URL('og.png', page.url()).href);
  const buf = await og.body();
  expect(buf.readUInt32BE(16)).toBe(1200);
  expect(buf.readUInt32BE(20)).toBe(630);
});

// T-053 owner decision: player-facing text says "tilts", never "moves".
test('no visible text, dialog text or meta description says "moves"', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-01T12:00:00Z'));
  await page.goto('/');
  await expect(page.locator('#board .tile')).not.toHaveCount(0);
  const MOVE = /\bmoves?\b/i;
  const head = page.locator('head');
  for (const sel of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    expect((await head.locator(sel).getAttribute('content')) ?? '', sel).not.toMatch(MOVE);
  }
  expect(await page.title()).not.toMatch(MOVE);
  // A no-op tilt fills the live region; then the page text includes dialogs and screen-reader text too.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#announce')).not.toHaveText('');
  const text = await page.evaluate(() => document.body.textContent ?? '');
  expect(text).not.toMatch(MOVE);
  const labels = await page.evaluate(() =>
    [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label') ?? ''),
  );
  for (const l of labels) expect(l).not.toMatch(MOVE);
});
