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
