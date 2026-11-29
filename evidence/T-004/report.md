# T-004 — Target shape, move counter and win

## What changed
- `src/engine/game.ts`: pure game state (`newGame`, `play`, `isSolved`). Win = exact colours in every cell, empty cells included (decision A). Every tilt counts as a move, including tilts that leave the board unchanged. Tilts after the win are ignored.
- `src/ui/start.ts`: hard-coded `SOLUTION` (`left, up, right`). `TARGET` is computed from `START`, so the puzzle can always be solved.
- UI: a small target preview and a "Tilts" counter above the board. When solved, a "Solved in N tilts!" status message appears (`role=status`) and the board gets a green outline.
- Tests: `tests/game.test.ts` (unit) and `e2e/win.spec.ts` (Playwright).

## Verification
- **Unit test, win on last move and not before:** `tests/game.test.ts` checks a known board with a 2-move sequence (`won` is false after move 1 and true after move 2). It also runs the real 3-move `SOLUTION` and asserts `won` only on the last move. Extra cases: swapped colours with the same shape do not win, and moves after the win are ignored. `npm run check` passes: 17 tests in 4 files.
- **Playwright 3-move solution:** `e2e/win.spec.ts` presses ←, ↑, →. After 2 moves the counter shows 2 and there is no message. After the 3rd it shows 3 and "Solved in 3 tilts!". `npx playwright test` passes: 4 tests, including the T-003 specs, which still pass.
- **Screenshots:** `before.png` is main after one ArrowLeft. `after.png` is the target UI at start. `win.png` is the win state.

## Not verified / notes
- Choice I made without a decision card: a tilt that changes nothing still counts. Worth confirming when par lands.
- There is no reset or undo. After a win the board is frozen until reload. Both are out of scope here.
- The target preview was not checked at a 375px width. The HUD is 96px plus the counter, so it should fit.
