// T-041: capture start-state screenshots at desktop and phone sizes. Usage: node scripts/shots-T041.mjs <baseURL> <prefix>
import { chromium } from '@playwright/test';

const [base, prefix] = process.argv.slice(2);
const browser = await chromium.launch();
for (const [name, width, height] of [['desktop', 1280, 800], ['mobile', 375, 812]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale: 'en-GB' });
  await ctx.addInitScript(() => localStorage.setItem('tilt.help.seen.v1', '1'));
  const page = await ctx.newPage();
  await page.goto(base);
  await page.waitForSelector('#target > *');
  await page.screenshot({ path: `${prefix}-${name}.png` });
  await ctx.close();
}
await browser.close();
