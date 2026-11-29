// T-058 screenshots: an open tab at 00:00:30 UTC after loading at 23:59:30.
// Usage: node scripts/shots-T058.mjs <baseURL> <outPrefix>
import { chromium, devices } from '@playwright/test';

const [base, out] = process.argv.slice(2);
const browser = await chromium.launch();
for (const [suffix, opts] of [
  ['', { viewport: { width: 1280, height: 800 } }],
  ['-phone', devices['iPhone 13']],
]) {
  const ctx = await browser.newContext({ ...opts, locale: 'en-GB' });
  await ctx.addInitScript(() => localStorage.setItem('tilt.help.seen.v1', '1'));
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date('2026-11-20T23:59:30Z') });
  await page.goto(base);
  await page.clock.runFor(60_000);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}${suffix}.png` });
  await ctx.close();
}
await browser.close();
