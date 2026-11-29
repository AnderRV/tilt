import { defineConfig } from 'vitest/config';

// T-054: full long-range sweep, kept out of `npm run check` (too slow for it).
export default defineConfig({ test: { include: ['tests/**/*.sweep.ts'], testTimeout: 600_000 } });
