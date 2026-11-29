# T-024 report — End-to-end tests use their own port

## What changed
- `playwright.config.ts`: default e2e port is now **4317** (`E2E_PORT` override kept for parallel worktrees).
- Playwright always starts its own server (`reuseExistingServer: false`) and `--strictPort` makes it fail loudly rather than drift to another port.
- `vite preview` for people is unchanged (Vite default 4173). No test assertions touched.
- No visible UI change, so no screenshots.

## Guardrail evidence — webServer block (playwright.config.ts)
```ts
const port = Number(process.env.E2E_PORT ?? 4317);

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: `http://localhost:${port}` },
  webServer: {
    command: `npm run build && npx vite preview --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
});
```
`baseURL`, `webServer.url` and the server command all derive from `port`; none is hardcoded to 4173.

## Grep for 4173 (excluding run logs and board/)
```
$ git grep -n 4173 -- ':!runs' ':!board'
playwright.config.ts:3:// E2E tests own port 4317 so they never collide with a human's `vite preview` on 4173.
```
Only a comment. package.json scripts use no port (`"e2e": "playwright test"`, `"preview": "vite preview"`). The only other hardcoded URL in e2e/ or scripts/ is `e2e/playtest.config.ts` on port 4199, which is not 4173.

## Verification
1. **e2e passes while 4173 is taken: PASS.**
```
$ npm ci                                   # exit 0
$ npx vite preview --port 4173 --strictPort &
$ lsof -nP -iTCP:4173 -sTCP:LISTEN
node    25113 <user>   18u  IPv6 ...  TCP [::1]:4173 (LISTEN)
$ npm run e2e
  ...
  ✓  20 e2e/a11y.spec.ts:29:1 › full puzzle playable with keyboard only, with focus and live announcements (424ms)
  ✓  22 e2e/a11y.spec.ts:66:1 › tiles and target carry a distinct symbol per colour (75ms)
  ✓  21 e2e/perf.spec.ts:30:1 › mobile performance score >= 95 (2.0s)

  22 passed (5.3s)
```
2. **`npm run check`: PASS** (after `npm ci`): typecheck, oxlint and vitest pass, then the build and budget step:
```
✓ built in 29ms
JS gzipped: 3.36 KB in 1 file(s) (budget 50 KB)
```

## Could not verify
- Nothing left unverified. Note: the factory should run `npm ci` in a worktree before checks. The previous run failed because node_modules was missing.
