# T-054 — Puzzles stay valid for years ahead

## What changed
- `tests/sweep/check.ts`: shared sweep logic. For each date it generates the puzzle, then checks that start ≠ target, the scramble reaches the target, the exact solver (maxDepth 30) agrees with `par`, par is 4–7, and generation + solve takes ≤ 200 ms. It collects the par distribution, the slowest day and any failing dates.
- `npm run sweep` (`vitest.sweep.config.ts` + `tests/full.sweep.ts`): checks every day from 2026-11-01 to 2031-12-31, prints the summary, and fails with the exact dates if any day fails.
- `tests/sweep-sample.test.ts`: runs in `npm run check` with 60 dates spread evenly across the same range, both ends included.
- The generator is unchanged.

## Full sweep summary (`npm run sweep`, 29 Nov 2026)
```
Sweep 2026-11-01 → 2031-12-31
Days checked: 1887
Par distribution:
  par 4: 847 (44.9%)
  par 5: 553 (29.3%)
  par 6: 309 (16.4%)
  par 7: 178 (9.4%)
Slowest day: 2026-11-01 — generate 5.3 ms + solve 1.1 ms = 6.4 ms
Failing dates: none
Sweep time: 1.3 s
```
Run time: 1.3 s for the sweep, 1.8 s wall clock for the whole `npm run sweep` command. The slowest day is the first one checked, which is JIT warm-up, not a hard puzzle. Every day comes in far under the 200 ms budget.

## Verification
- **Report has the full sweep summary and its run time**: see above.
- **Fast sample runs in `npm run check` and passes**: `npm run check` passed: tsc, oxlint, 14 test files / 69 tests including `sweep-sample.test.ts`, build and budget. The sample checks 60 dates, all valid, par spread 27/17/10/6 across 4–7, in under 0.1 s.

## Notes / not verified
- The full sweep takes about 1.5 s, well under the ~20 s limit, so it could go into `npm run check` instead of the sample. I kept the split the ticket describes. Moving it in is a one-line change if the owner wants it.
- `puzzleForDate` re-rolls in an unbounded loop. A date that never reached par 4–7 would hang the sweep instead of failing it. No date in the range does this. Bounding the loop would mean changing the generator, which is out of scope here.
- No UI change, so no screenshots.
