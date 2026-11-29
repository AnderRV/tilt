# T-012 — Restart and undo

## What changed
- `src/engine/game.ts`: `Game` now keeps `history` (board before each tilt; `history.length === moves`). New pure `undo()` and `restart()`.
- UI: Undo and Restart buttons under the HUD (44px touch targets, disabled at 0 moves). Keys: Z / Backspace = undo, R = restart (ignored with Ctrl/Cmd/Alt so browser shortcuts still work).
- Announcements in the existing `#announce` live region: "Undid last tilt. N tilts." / "Restarted. 0 tilts."
- Undoing out of a win hides the win panel. Stats: `recordWin` already ignores repeat wins on the same date, so only the first win counts. The share text still uses the move count of that win, unchanged.

## Verification
- Unit (`tests/undo.test.ts`): undo after 5 moves returns each exact previous board and move count; undo at the start returns the same game; restart gives the start board, 0 moves, empty history; undo after a win clears `won`.
- e2e (`e2e/undo.spec.ts`): for 2026-12-01, a wrong tilt, then Z, then the known solution → "Solved in N tilts!". A second test drives the Undo/Restart buttons by mouse and Backspace/R by keyboard, and checks the announcements.
- `npm run check` passes (44 unit tests, lint, build, budget 3.04 KB). The full Playwright suite passes (13/13, including axe and perf 100).
- Screenshots: `before.png` / `after.png` (desktop 1280), `before-375.png` / `after-375.png` (375×812), each taken after one tilt.

## Could not verify / notes
- Touch was tested only as a tap/click on real `<button>`s. No real-device test.
- Port 4173 was taken by another process on this machine, so I ran e2e with a throwaway config on port 4199. It is not committed.
