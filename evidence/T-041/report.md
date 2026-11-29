# T-041 — Target card: tiny target preview and dead space

## What changed
- Target preview enlarged: 176px wide on every desktop viewport (`min-width: 900px`, any height; cells ~20.4px, was ~13px), 144px on phones (cells ~16.6px, was ~15.6px), 160px only on in-between widths (420–900px). Glyphs scaled up to match.
- Review fix: the 176px width used to apply only at heights ≤ 960px, so 1920×1080 had ~18.6px cells. It now sits in the plain `min-width: 900px` block.
- TILTS and PAR are now stacked in one column (`.scores`) directly beside the target, vertically centred; the card no longer has an empty block.
- **Trade-off:** at desktop heights ≤ 960px the HUD is ~42px taller, so the board's height budget went from `100vh - 352px` to `100vh - 394px`. At 1280×800 the board is 406px (was 448px). Needed to keep the page fitting without scroll.
- New E2E `e2e/target-size.spec.ts`; screenshot helper `scripts/shots-T041.mjs`.

## Verification
- Before/after screenshots: `before-desktop.png` / `after-desktop.png` (1280×800), `before-mobile.png` / `after-mobile.png` (375×812). Before = `main` build, after = this branch.
- Cell-width E2E: `target-size.spec.ts` asserts the first target cell is ≥ 20px at 1280×800 and 1920×1080 and ≥ 16px at 375×812, and that 1280×800 doesn't scroll. Passes.
- No dead space / same row (same spec, all three viewports): `.scores` starts right of `#target` and overlaps it vertically, so they are on one row. Nothing overflows `.hud` (`scrollWidth ≤ clientWidth`). The target→scores gap is ≤ 24px and the space between scores and the card's right edge is ≤ 24px. Passes at 375px too, so no wrapping on phones.
- Guardrails: full E2E suite passes (50/50), including `win-layout.spec.ts` (board doesn't move on win) and `fit-desktop.spec.ts` (fits 1280×800 through a win). No palette or font-family changes. `npm run check` passes.

## Not verified / notes
- Board shrinking ~9% at 1280×800 is a side effect the ticket didn't call out. If the owner prefers the bigger board, a follow-up could move the target card beside the board on wide screens.
