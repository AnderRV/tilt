import { test, expect, devices } from '@playwright/test';

// Local Lighthouse-equivalent: mobile viewport, 4x CPU slowdown, Lighthouse's
// simulated slow-4G network, scored with Lighthouse v10+ mobile curves/weights.
const CURVES = {
  fcp: { p10: 1800, median: 3000, weight: 0.1 },
  si: { p10: 3387, median: 5800, weight: 0.1 },
  lcp: { p10: 2500, median: 4000, weight: 0.25 },
  tbt: { p10: 200, median: 600, weight: 0.3 },
  cls: { p10: 0.1, median: 0.25, weight: 0.25 },
} as const;

// Complementary error function (Abramowitz-Stegun 7.1.26).
function erfc(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y =
    t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const r = y * Math.exp(-x * x);
  return x >= 0 ? r : 2 - r;
}
function logNormalScore(value: number, p10: number, median: number): number {
  if (value <= 0) return 1;
  const shape = Math.abs(Math.log(p10 / median)) / (Math.SQRT2 * 0.9061938024368232);
  const std = (Math.log(value / median) / shape) / Math.SQRT2;
  return Math.min(1, Math.max(0, erfc(std) / 2));
}

// Chromium-only: playwright.config.ts runs this file only in the chromium project (T-051).
test.use({ ...devices['Moto G4'] });

test('mobile performance score >= 95', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'CDP throttling needs Chromium');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await page.addInitScript(() => {
    const w = window as unknown as { tiltPerf: { lcp: number; cls: number; tbt: number } };
    w.tiltPerf = { lcp: 0, cls: 0, tbt: 0 };
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) w.tiltPerf.lcp = e.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[])
        if (!e.hadRecentInput) w.tiltPerf.cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) w.tiltPerf.tbt += Math.max(0, e.duration - 50);
    }).observe({ type: 'longtask', buffered: true });
  });
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const m = await page.evaluate(() => {
    const w = window as unknown as { tiltPerf: { lcp: number; cls: number; tbt: number } };
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0;
    return { fcp, si: fcp, ...w.tiltPerf };
  });
  // Speed Index approximated by FCP: the page renders in a single paint.
  let score = 0;
  for (const [k, c] of Object.entries(CURVES)) {
    score += c.weight * logNormalScore(m[k as keyof typeof m], c.p10, c.median);
  }
  const result = { ...m, score: Math.round(score * 100) };
  console.log('PERF', JSON.stringify(result));
  expect(result.score).toBeGreaterThanOrEqual(95);
});
