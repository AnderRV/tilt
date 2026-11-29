# T-011 report

## What changed
- Lint: **oxlint** 1.93 (dev dep, per decision C) with `correctness` + `suspicious` categories as errors (`.oxlintrc.json`). `npm run lint` covers src, tests, e2e, scripts.
- Fixed findings: moved a test helper to module scope (`tests/meta.test.ts`). One rule disabled with a justification comment: `unicorn/prefer-add-event-listener`, since the share handler is reassigned on purpose so repeated wins don't stack handlers.
- Budget: `scripts/budget.mjs` gzips every `.js` in `dist/` and fails if the total is over 50 KB (or if there's no JS at all).
- `npm run check` = `tsc` → oxlint → vitest → `vite build` → budget.
- Perf: `e2e/perf.spec.ts` measures performance locally the way Lighthouse would (details below) and fails if the score is under 95.

## Verification
- **Lint fails on errors:** I added a temporary file with `NaN === NaN`. `npm run lint` exited 1 with `eslint(use-isnan)`, and I removed the file afterwards. On the real code, lint is clean.
- **Budget:** `npm run check` passes and prints `JS gzipped: 2.75 KB in 1 file(s) (budget 50 KB)`.
- **Performance (mobile), from `npx playwright test perf`:** Moto G4 emulation, 4× CPU slowdown, 150 ms RTT / 1.6 Mbps down. Scored with Lighthouse's mobile log-normal curves and weights (FCP 10%, SI 10%, LCP 25%, TBT 30%, CLS 25%).
  - FCP 384 ms, LCP 424 ms, TBT 0 ms, CLS 0, SI ≈ FCP 384 ms → **score 100**.
- Full e2e suite: 11 passed.

## Not verified
- I did not run the real Lighthouse CLI. Running it needed a background preview server, which needs interactive approval this run didn't have. The Playwright measurement stands in for it. Speed Index is approximated by FCP because the page renders in a single paint.
- No screenshots: nothing in the UI changed.
