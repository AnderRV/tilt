# T-016 report — Previous day stops at launch day (decision A)

## What changed
- `src/engine/daily.ts`: new `firstPlayableDate(today)`, which returns launch day (2026-12-01), or today while today is still before launch. `dateFromQuery` now sends any `?date=` before that day to today.
- `src/main.ts`: Previous day is disabled when the current puzzle is on or before the first playable day. The click handler also enforces the bound.
- The pre-launch preview of today's puzzle is unchanged (label "Tilt preview (launches 2026-12-01)"). Previous day is disabled there too, so there is no practice before launch.
- Tests: `tests/playday.test.ts` now asserts that pre-launch dates fall back to today. It replaces the old assertion that `?date=2026-11-01` was accepted, which the decision overturns. `e2e/playday.spec.ts` replaces "pre-launch dates keep the preview label", whose `?date=2026-11-20` is now rejected by design, with four tests: launch day, stopping at #1, `?date=` fallback, and the pre-launch preview.

## Verification
- e2e "on launch day Previous day is disabled": clock 2026-12-01, `/` shows "Tilt #1" and `#prev-day` is disabled.
- e2e "Previous day stops at #1": from `?date=2026-12-02`, one click reaches #1 and the button becomes disabled.
- e2e "dates before launch fall back to today": `?date=2026-11-30` and `?date=2025-01-01` show today's puzzle (#10).
- e2e "pre-launch preview of today still works": clock 2026-11-20 shows the preview label, with Previous day disabled.
- `npm run check` passes. Full Playwright suite: 28 passed.
- Screenshots: `before.png` (main) and `after.png` (branch), both at clock 2026-12-01. Previous day is enabled before and disabled after.

## Not verified
- Nothing outstanding.
