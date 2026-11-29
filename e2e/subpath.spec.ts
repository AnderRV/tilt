import { expect, test, type Page } from '@playwright/test';
import { equals, tilt } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';

// T-052: the site built with BASE_PATH=/tilt/ and served under /tilt/, as on a GitHub Pages project site.
// Runs only in the `subpath` Playwright project (see playwright.config.ts).
const BASE = '/tilt/';
const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;

/** Records every response >= 400 and every failed request while the page runs. */
function watchNetwork(page: Page): string[] {
  const bad: string[] = [];
  page.on('response', (r) => {
    if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`);
  });
  page.on('requestfailed', (r) => bad.push(`failed ${r.url()}`));
  return bad;
}

test('loads under /tilt/ with no 404s, and a full puzzle can be won', async ({ page }) => {
  const bad = watchNetwork(page);
  await page.clock.setFixedTime(new Date('2026-11-01T12:00:00Z'));
  const p = puzzleForDate('2026-11-01');
  let b = p.start;
  let n = 0;
  for (const d of p.scramble) {
    b = tilt(b, d);
    n++;
    if (equals(b, p.target)) break;
  }
  await page.goto(BASE);
  await expect(page.locator('#puzzle-no')).toHaveText('Tilt #1 · 1 Nov');
  await expect(page.locator('#board .tile')).not.toHaveCount(0);
  for (const d of p.scramble.slice(0, n)) await page.keyboard.press(KEYS[d]);
  await expect(page.locator('#status')).toHaveText(`Solved in ${n} ${n === 1 ? 'tilt' : 'tilts'}!`);
  await page.waitForLoadState('networkidle');
  expect(bad).toEqual([]);
  // Scripts and styles really came from the sub-path.
  const assets = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>('script[src], link[rel="stylesheet"]')].map(
      (e) => new URL('src' in e && e.src ? e.src : (e as HTMLLinkElement).href).pathname,
    ),
  );
  expect(assets.length).toBeGreaterThan(0);
  for (const a of assets) expect(a.startsWith(`${BASE}assets/`), a).toBe(true);
});

test('Previous day and ?date= stay under /tilt/', async ({ page }) => {
  const bad = watchNetwork(page);
  await page.clock.setFixedTime(new Date('2026-11-05T12:00:00Z'));
  await page.goto(BASE);
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #5');
  await page.locator('#prev-day').click();
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #4');
  await expect(page.locator('#puzzle-no')).toContainText('practice');
  expect(new URL(page.url()).pathname).toBe(BASE);
  expect(new URL(page.url()).searchParams.get('date')).toBe('2026-11-04');
  await page.locator('#next-day').click();
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #5');
  expect(new URL(page.url()).pathname).toBe(BASE);
  expect(new URL(page.url()).searchParams.has('date')).toBe(false);

  await page.goto(`${BASE}?date=2026-11-02`);
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #2');
  await page.reload();
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #2');
  await page.goto(`${BASE}?today=2026-11-03`);
  await expect(page.locator('#test-banner')).toContainText('2026-11-03');
  await expect(page.locator('#puzzle-no')).toContainText('Tilt #3');
  expect(bad).toEqual([]);
});

test('icons, manifest and share image resolve under /tilt/', async ({ page, request }) => {
  await page.goto(BASE);
  const head = page.locator('head');
  const refs = [
    await head.locator('link[rel="icon"][type="image/svg+xml"]').getAttribute('href'),
    await head.locator('link[rel="icon"][type="image/png"]').getAttribute('href'),
    await head.locator('link[rel="apple-touch-icon"]').getAttribute('href'),
    await head.locator('link[rel="manifest"]').getAttribute('href'),
    await head.locator('meta[property="og:image"]').getAttribute('content'),
    await head.locator('meta[name="twitter:image"]').getAttribute('content'),
  ];
  const check = async (ref: string, from: string): Promise<string> => {
    const url = new URL(ref, from);
    expect(url.pathname.startsWith(BASE), `${ref} → ${url.pathname}`).toBe(true);
    expect((await request.get(url.href)).status(), url.href).toBe(200);
    return url.href;
  };
  for (const ref of refs) await check(ref!, page.url());

  const manifestUrl = new URL('manifest.webmanifest', page.url()).href;
  const manifest = await (await request.get(manifestUrl)).json();
  for (const icon of manifest.icons) await check(icon.src, manifestUrl);
  expect(new URL(manifest.start_url, manifestUrl).pathname).toBe(BASE);
});
