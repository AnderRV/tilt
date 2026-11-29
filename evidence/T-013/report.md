# T-013 — Play any day

## What changed
- `?date=YYYY-MM-DD` loads that day's puzzle (`dateFromQuery` in `src/engine/daily.ts`). Invalid dates (bad format, impossible days like 02-30) and future dates fall back to today.
- "‹ Previous day" / "Next day ›" buttons around the puzzle label. They swap the puzzle in place, update the URL via `history.replaceState` (today = no `?date`), and announce "Tilt #N, date (practice). Par P." in the existing `#announce` live region. Next is disabled on today.
- Non-today puzzles show "· YYYY-MM-DD (practice)" and a win there never calls `recordWin`/`saveStats`; the win panel shows the unchanged stored stats.
- Pre-launch dates keep `puzzleLabel`'s preview label (no change in behaviour).
- New tests: `tests/playday.test.ts` (unit), `e2e/playday.spec.ts` (e2e).

## Verification
- `?date=2026-12-05` → "Tilt #5"; next → #6 and URL `?date=2026-12-06`; previous ×2 via keyboard (focus + Enter) → #4 and URL updated; announcement checked. (`e2e/playday.spec.ts`)
- Winning 2026-12-03 while today is 2026-12-10 leaves `localStorage['tilt.stats.v1']` unchanged and "Played" at 0. (`e2e/playday.spec.ts`)
- Screenshots: `before.png`/`after.png` (1280×800) and `before-mobile.png`/`after-mobile.png` (375×812), all at `?date=2026-12-05` with clock fixed to 2026-12-10. Before = main build (ignores `?date`).
- `npm run check` passes (typecheck, lint, 47 unit tests, build, budget 3.34 KB). Full Playwright suite: 17/17 pass, including axe and the mobile performance test.

## Notes / could not verify
- Port 4173 was held by another process, so e2e ran with a temporary copy of the config on another port (not committed).
- Product call made without a card: future dates are treated as invalid (fall back to today) and Next stops at today, so unreleased puzzles are not exposed. Easy to revert if the owner wants otherwise.
- First axe run flagged `label-content-name-mismatch` (aria-label vs visible text); fixed by making the visible text the accessible name.
