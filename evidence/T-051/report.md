# T-051 — Run the browser tests in Safari, iPhone Safari and Firefox

## What changed
- `playwright.config.ts`: four projects — `chromium` (Desktop Chrome), `webkit` (Desktop Safari), `iphone` (iPhone 13, WebKit), `firefox` (Desktop Firefox). `npm run e2e` runs all of them.
- `perf.spec.ts` is excluded from the three non-Chromium projects via `testIgnore`, and the file says so in a comment. Its existing in-test Chromium skip stays as a second guard.
- New `e2e/clipboard.ts` helper: it grants clipboard permissions and allows reading the clipboard back only in Chromium. `share`, `stats-dialog` and `reload` use it. Every browser still asserts the visible "Copied!" text, which the app sets only after `navigator.clipboard.writeText` resolves (`src/main.ts:107-108`). The exact clipboard-text assertion still runs in Chromium.
- `win-layout.spec.ts`: the 8px win-panel margin now allows up to 2px of font-metric difference (`<= height + 2`). A difference of 3px or more still fails.
- No runtime, `src/` or dependency changes.

## Verification
- **Four projects, all pass:** `npx playwright test` (the same as `npm run e2e`). Summary line:
  `233 passed (46.4s)`
  That is 58 tests × 4 projects + 1 perf test (Chromium only) = 233.
- **Run time:** before, Chromium only: `59 passed (9.7s)`. After, four projects: `233 passed (46.4s)`. Both runs used 6 workers on this machine, and both times are as Playwright reports them.
- `npm run check` passes.
- Screenshots skipped: this ticket changes no visible UI.

## Not verified
- I did not measure the exact Firefox overshoot of the `win-layout` margin. The ticket reports 1px, and the test now passes with the 2px allowance.
