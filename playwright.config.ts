import { defineConfig, devices } from '@playwright/test';

// E2E tests own port 4317 so they never collide with a human's `vite preview` on 4173.
// E2E_PORT lets parallel worktrees pick yet another port.
const port = Number(process.env.E2E_PORT ?? 4317);
// T-052: a second server serves a BASE_PATH=/tilt/ build (own outDir) under /tilt/, like GitHub Pages.
const subPort = port + 1;
// T-030: most specs test play, not onboarding, so start as a returning player.
// e2e/help.spec.ts clears this to test the first visit.
const helpSeen = (p: number) => ({
  cookies: [],
  origins: [{ origin: `http://localhost:${p}`, localStorage: [{ name: 'tilt.help.seen.v1', value: '1' }] }],
});

export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL: `http://localhost:${port}`,
    // T-032: dates are locale-formatted; pin the locale so label assertions are stable.
    locale: 'en-GB',
    storageState: helpSeen(port),
  },
  // T-051: every test runs in Chromium, desktop Safari, iPhone Safari and Firefox.
  // perf.spec.ts measures with Chromium-only CDP throttling, so it runs in the chromium project only.
  // T-052: subpath.spec.ts runs only in the `subpath` project, against the /tilt/ server.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: 'subpath.spec.ts' },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: ['perf.spec.ts', 'subpath.spec.ts'] },
    { name: 'iphone', use: { ...devices['iPhone 13'] }, testIgnore: ['perf.spec.ts', 'subpath.spec.ts'] },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: ['perf.spec.ts', 'subpath.spec.ts'] },
    {
      name: 'subpath',
      testMatch: 'subpath.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${subPort}`, storageState: helpSeen(subPort) },
    },
  ],
  webServer: [
    {
      command: `npm run build && npx vite preview --port ${port} --strictPort`,
      url: `http://localhost:${port}`,
      reuseExistingServer: false,
    },
    {
      command: `npx vite build --outDir dist-subpath && npx vite preview --outDir dist-subpath --port ${subPort} --strictPort`,
      env: { BASE_PATH: '/tilt/' },
      url: `http://localhost:${subPort}/tilt/`,
      reuseExistingServer: false,
    },
  ],
});
