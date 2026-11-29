import { defineConfig } from '@playwright/test';

// E2E tests own port 4317 so they never collide with a human's `vite preview` on 4173.
// E2E_PORT lets parallel worktrees pick yet another port.
const port = Number(process.env.E2E_PORT ?? 4317);

export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL: `http://localhost:${port}`,
    // T-032: dates are locale-formatted; pin the locale so label assertions are stable.
    locale: 'en-GB',
    // T-030: most specs test play, not onboarding, so start as a returning player.
    // e2e/help.spec.ts clears this to test the first visit.
    storageState: {
      cookies: [],
      origins: [
        { origin: `http://localhost:${port}`, localStorage: [{ name: 'tilt.help.seen.v1', value: '1' }] },
      ],
    },
  },
  webServer: {
    command: `npm run build && npx vite preview --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
});
