# T-050 — Launch day is 1 Nov 2026

## What changed
- `src/engine/daily.ts`: `LAUNCH_DATE` `2026-12-01` → `2026-11-01` (comments updated). Nothing else in the engine changed: generator, seeding and par are untouched.
- `tests/fixtures/boards-pre-T050.json`: start/target/scramble/par for 2026-11-01, 2026-11-12 and 2027-03-15, generated with the **old** code and committed before the change.
- New `tests/launch-date.test.ts`: numbering (11-01 → #1, 11-12 → #12, 10-31 → 0) and a byte-identical comparison against that fixture.
- New `e2e/launch-nov.spec.ts`: clock 2026-11-12, no test banner, "Tilt #12 · 12 Nov", Previous day ×11 reaches #1, then disabled.
- Existing tests: post-launch dates moved 30 days earlier (`2026-12-DD` → `2026-11-DD`, so the puzzle numbers in the assertions stay the same) and month labels updated (Dec/dic → Nov/nov). Pre-launch cases (preview label, test mode, date fallback) moved to October 2026. `2027-01-01` is now #62. `2027-11-01` is now the #366 case. No assertion was removed or loosened.

## Verification
- Unit: `tests/launch-date.test.ts` passes. The fixture was written by the pre-change code, so the boards for all 3 dates are byte-identical before and after.
- e2e: `e2e/launch-nov.spec.ts` passes. Pre-launch behaviour is still covered with the clock in October: `win.spec` preview label, `playday.spec` pre-launch preview, `testmode.spec` with `?today=`.
- `npm run check`: 62/62 unit tests, typecheck, lint, build and budget all pass. `npm run e2e`: 59/59 pass.
- Screenshots, both with the clock at 2026-11-12: `before.png` uses main's `daily.ts` and shows the preview label. `after.png` is this branch and shows "Tilt #12 · 12 Nov".

## Not verified / notes
- `meta.test.ts` dates (stats/streaks) are not tied to the launch date, so I left them alone.
- One side effect of the date shift: the `label.spec` "practice day" case would have become `2026-11-31`, which is invalid. I set it to `2026-11-30` instead.
