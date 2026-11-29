# T-029 — Test past games before launch with ?today=

**Try it:** `npm run dev`, then open `http://localhost:5173/?today=2026-12-10`
(on the deployed site: `<site>/?today=2026-12-10`).

## What changed
- `todayFromQuery()` in `src/engine/daily.ts`: reads `?today=`, accepts only real YYYY-MM-DD dates, otherwise null (ignored).
- `src/main.ts`: when `?today=` is valid, it replaces the real UTC date as "today". All existing logic (puzzle numbering, `?date=`, Prev/Next limits) runs unchanged on top of it. `LAUNCH_DATE` and puzzle numbers are untouched.
- Test mode never reads stored stats (no solved-state restore) and never calls `saveStats`.
- Banner "Test mode · pretending today is <date>" (`#test-banner`), pinned bottom-centre so it doesn't shift the layout.
- Navigation already edits the current URL, so `?today=` stays in the URL with Prev/Next.

## Verification
- e2e `e2e/testmode.spec.ts` (real clock fixed at 2026-11-10, pre-launch):
  - `/?today=2026-12-10` → banner + "Tilt #10"; Previous day ×9 → "Tilt #1", Previous then disabled; Next ×9 → "Tilt #10", Next disabled, URL still `?today=2026-12-10`.
  - `?today=2026-12-10&date=2026-12-04` → Tilt #4.
  - Seeded stats in localStorage, won #10 in test mode → localStorage byte-identical.
  - `?today=nope` / `?today=2026-02-30` → no banner, normal pre-launch preview.
- Unit test for `todayFromQuery` in `tests/daily.test.ts`.
- `npm run check` passes; full Playwright suite: 35 passed.
- Screenshots: `before.png` (main, same URL: param ignored, preview shown), `after.png` (test mode, Tilt #10, banner).

## Not verified / notes
- Banner slightly overlaps the board's bottom edge at 1280×720. It only shows in test mode, so I left it.
