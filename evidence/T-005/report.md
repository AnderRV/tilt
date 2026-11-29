# T-005 — Daily puzzle from the date

## What changed
- `src/engine/daily.ts`: seeded mulberry32 PRNG (FNV-1a hash of `tilt:<YYYY-MM-DD>`), `puzzleForDate`, `dailyPuzzle(now)` keyed on the **UTC** date. No network calls.
- Start board: 10–16 tiles, 6 colours, random cells. Target = 3–5 random tilts applied to the start; each tilt must change the board, and the target must differ from the start. This follows the guardrail: the target is always reachable, never placed at random. The tilt sequence is kept as `scramble`.
- Numbering (decision A): `LAUNCH_DATE = 2026-12-01` is Tilt #1. Before that date the label reads "Tilt preview (launches 2026-12-01)".
- `index.html` / `main.ts`: show the label in `#puzzle-no` and play today's puzzle in place of the hard-coded one. `src/ui/start.ts` stays, because its unit test still uses it.
- E2E specs pin the browser clock (`page.clock.setFixedTime`) so they stay deterministic. The win test plays the day's scramble. A new test covers the pre-launch label.

## Verification
- **Same date gives the same puzzle; different dates give different ones**: `tests/daily.test.ts`, passing.
- **23:30 UTC−5 and 04:30 UTC the next day give the same puzzle**: unit test, passing (both resolve to 2026-12-02).
- **365 consecutive days, none solved at the start**: unit test, passing. It also checks that each target equals start + scramble, and that all 365 start boards are different.
- `npm run check`: 22 tests in 5 files pass. Playwright: 5 out of 5 pass.
- Screenshots: `before.png` (main), `after.png` (Tilt #1 on 2026-12-01), `after-prelaunch.png` (preview label).

## Not verified / notes
- The scramble is not a minimum solution. Par is T-006.
- Before launch, players still get a real date-seeded puzzle; only the label changes.
