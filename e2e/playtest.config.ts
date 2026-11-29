import { defineConfig } from '@playwright/test';

// T-014 exploratory playtest config (own port so it never clashes with the main e2e run).
export default defineConfig({
  testDir: '.',
  testMatch: 'playtest.qa.ts',
  reporter: 'line',
  use: { baseURL: 'http://localhost:4199' },
  webServer: {
    command: 'npm run build && npx vite preview --port 4199 --strictPort',
    url: 'http://localhost:4199',
    reuseExistingServer: true,
  },
});
