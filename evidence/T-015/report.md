# T-015 report — keep each day's progress in memory (decision A)

## What changed
- `src/main.ts`: before switching, `goToDay` saves the current game in a `Map<date, game>` that lasts only for the session. Coming back to a day restores its saved game: board, tilt count and undo history.
- If the restored game was already won, its win panel shows again. Stats are not counted twice, because `recordWin` ignores repeat wins.
- Nothing is kept across reloads (out of scope).
- `e2e/playday.spec.ts`: a new test follows the ticket's repro steps.

## Verification
- e2e "switching day keeps each day's progress for the session": clock set to 2026-12-10. Tilt today twice, focus Previous day and press Enter (the previous day shows 0 tilts), tilt once there, then click Next day. Today shows 2 tilts, the same board cells and an enabled Undo. Going back to the previous day shows its 1 tilt. Passes.
- `npm run check` passes. Full Playwright suite: 20/20 pass.
- Screenshots: `before.png` is T-014's screenshot of the bug. `after.png` shows today restored with 2 tilts after the round trip.

## Not verified / notes
- Another worktree's server was holding port 4173, so the suite ran with a temporary copy of the config on port 4315. That copy is not committed.
- Arrow keys still tilt the board while a day button has focus. The decision split this into its own ticket. See new-tickets/.
