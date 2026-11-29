# T-006 — Par: compute the minimum number of tilts

## What changed
- `src/engine/solver.ts`: `solve(start, target)` — breadth-first search over board states (dedup by `serialize`), returns the true minimum tilts, or `null` if unreachable within 30.
- `src/main.ts` + `index.html`: the HUD shows **Par** next to Tilts, computed in the browser at load.
- `tests/solver.test.ts`: hand-made puzzles (0, 1, 2, 5 moves, unreachable), cross-checked against an independent brute force over all tilt sequences; 365-day benchmark.
- `e2e/par.spec.ts`: checks the page shows the solver's par for 2026-12-01; produces the screenshots.

## Verification
- **Hand-made puzzles of known minimum (1, 2, 5):** `tests/solver.test.ts`. 1 = one tile slid right; 2 = one tile to the opposite corner; 5 = three tiles in a corner L rotated around the board (down, right, up, left, down). Each is confirmed by exhaustive brute force (all 4^k sequences, k ≤ n) that nothing shorter works.
- **Benchmark over 365 days** (2026-12-01 … 2027-11-30, Node/Vitest on the dev machine):
  `max 0.569 ms (2026-12-04), mean 0.068 ms` — far below the 200 ms guardrail, so no build-time precompute needed.
  Par distribution: `{1: 17, 2: 204, 3: 100, 4: 41, 5: 3}`.
- `npm run check`: 29 tests pass. `npm run e2e`: 6 pass.
- Screenshots: `before.png` (main, no par) and `after.png` (branch, "PAR 3" for Tilt #1).

## Not verified / notes
- Benchmark ran in Node, not a real browser; with a 350× margin this is not a concern.
- Observation for the owner (not in scope): 17/365 days have par 1 and most are par 2, because the generator's 3–5 random tilts often collapse. Puzzle difficulty may deserve its own ticket.
- Par styling is plain (smaller than the Tilts counter); no design decision was taken.
