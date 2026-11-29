# T-007 — Make daily puzzles harder (decision A: reject easy boards)

## What changed
- `src/engine/daily.ts`: scramble lengthened to 6–13 tilts; after each scramble the T-006 solver computes exact par (BFS, depth-capped at 7) and the board is re-rolled from the same seeded PRNG until par is 4–7 (up to 20 scrambles per start, then a new start). Tiles (10–16) and colours (6) unchanged, so the look is the same.
- `Puzzle` now carries `par`; exported `PAR_MIN = 4`, `PAR_MAX = 7`.
- `src/main.ts`: HUD shows `puzzle.par` instead of re-solving in the browser.
- `tests/daily.test.ts`: new 365-day test asserting par is exact (independent `solve()` with default depth matches `puzzle.par`), ≥70% of days at 4–7 (and in fact all 365), and solver max < 200 ms.

## Verification
- **365-day distribution** (2026-12-01 → 2027-11-30, logged by the test):
  `par {4:156, 5:114, 6:65, 7:30}` → **365/365 (100%) in 4–7**. Before: {1:17, 2:204, 3:100, 4:41, 5:3}, 12%.
- **Solver time**: max 0.5 ms per daily solve (limit 200 ms); max full generation (including re-rolls) 1.7 ms.
- **Solvable/exact**: target built by applying the scramble (existing test still checks `scramble` reproduces target); par cross-checked against an unrestricted `solve()` each day.
- `npm run check`: 30/30 unit tests pass, typecheck clean. Playwright e2e: 6/6 pass.
- Visual: `before.png` (main, 2026-12-01) vs `after.png` (this branch, Tilt #1, par 5). Same layout; only puzzle content differs.

## Not verified / notes
- Daily boards change for every date (the generator consumes the PRNG differently), including pre-launch preview days. Nothing is launched yet (launch 2026-12-01), so no player-visible history breaks.
- Distribution differs slightly from the decision card's estimate ({4:210,5:100,6:42,7:13}) because the final re-roll loop differs in detail; it is harder than estimated and still 100% in band.
