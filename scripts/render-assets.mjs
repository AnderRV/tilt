// Renders PNG icons and the Open Graph image from in-repo sources into public/.
// Usage: node scripts/render-assets.mjs
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const svg = readFileSync(`${root}public/icon.svg`, 'utf8');
const icons = [
  ['favicon-32.png', 32],
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
];
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size] of icons) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
  await page.screenshot({ path: `${root}public/${name}`, omitBackground: true });
}
await page.setViewportSize({ width: 1200, height: 630 });
await page.goto(`file://${root}scripts/og.html`);
await page.screenshot({ path: `${root}public/og.png` });
await browser.close();
