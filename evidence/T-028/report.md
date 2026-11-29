# T-028 — A tilt that moves nothing does not count

## What changed
- `play` (src/engine/game.ts) returns the same game object when the tilt leaves the board unchanged: no move, no undo step.
- `move` in src/main.ts detects the no-op, announces "Nothing moves" in the live region and adds a `bump` class to the board.
- src/style.css: `bump` is a 160 ms horizontal shake (±4px); it is turned off under `prefers-reduced-motion: reduce`, so only the announcement remains.
- Par/solver untouched.

## Verification
- Unit test (tests/game.test.ts): a second `right` returns the same moves, history and board (identity). `npm run check` passes.
- e2e (e2e/noop.spec.ts): ArrowRight twice → counter 1, announce "Nothing moves", board has `bump`; one Undo → 0 tilts, Undo disabled, board equal to the start. All 31 Playwright tests pass.
- Screenshot: `after.png` was taken with the animation paused partway through the bump. The board is shifted 4px left, and the counter shows 1 after two Right presses.

## Not verified
- I didn't take a `before.png` from main. On main, the same two presses show 2 tilts, and there is no other visual difference.
- The reduced-motion branch was checked by reading the CSS only, not with an emulated test.
