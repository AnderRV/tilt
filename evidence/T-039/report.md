# T-039 report

## What changed
- The one-row `‹ TILT #10 · DEC 10 ›` layout with compact 44px chevrons already shipped in T-037 (`1c2eeea`), so the large stacked buttons from `runs/T-034/mobile-1-start.png` were already gone on main.
- What remained was vertical slack. At ≤420px, `h1` now has `margin: 0; line-height: 1` and the day row has `margin: 0 0 4px`. Only `src/style.css` changed, inside the existing phone media query, so the desktop header is untouched.

## Verification
- Before/after at 375×812 (`?today=2026-12-10`): `before.png`, `after.png`, captured by `shot.mjs`.
  - Top of the target card (`.hud`): 158px → 124px, so it **moves up 34px** (≥ 30 ✓).
  - Day row: 106 → 76. The label is still on one row between the chevrons.
- Accessible names "Previous day" / "Next day" are unchanged (no HTML change). The buttons are still 44×44 (measured).
- `npm run check` passes. Full Playwright suite: 47/47, including `e2e/label.spec.ts`.

## Notes
- In the first full e2e run, `e2e/help.spec.ts` failed once: the dialog was still visible after reload. It passed 9/9 with `--repeat-each=3` and in the next full run. A CSS-only change can't affect that test, so the failure looks flaky.
