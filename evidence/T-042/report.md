# T-042 report — desktop win panel

## What changed
- Moved the "Solved in N tilts!" message (`#status`, same id/role) from above the board into `#win`, so message, stats and Share are one panel.
- `#win` is now a card (light tinted background, 12px radius); the message is bold.
- Desktop (≥ 900px): Share is the dominant action (full panel width, 52px, bold, hover state), and the panel is centred vertically against the board (`top: 50%; translateY(-50%)`). It is still absolutely positioned in reserved space, so the board never moves.
- Mobile (< 900px), after review: `.play` gets a 30px top margin, the space the old `#status` line took (22px line + 8px margin). The board top stays exactly where it is on main (y = 371 at 375×812, measured on both).
- Mobile panel compacted: message on the top row, then stats and Share side by side. Share is 44px tall. The panel still sits below the board.

## Verification
- Screenshots of the `won` state at 1280×800 and 375×812: `before-desktop.png`, `after-desktop.png`, `before-mobile.png`, `after-mobile.png` (from `e2e/win-layout.spec.ts` with `SCREENSHOT_DIR`). `after-mobile.png` shows Share fully visible.
- Guardrails: `e2e/win-layout.spec.ts` now asserts that Share is fully inside the viewport, without scrolling, at all sizes (1280, 1000, 900 and **375** wide). Before, this was only checked at ≥ 900px. The board-doesn't-move check is unchanged. All 4 pass.
- Finding: on main, this new mobile assertion **fails as well**. Share's bottom edge is at 819px in an 812px viewport, so it was already cut off by 7px. The first version of this branch made it worse (851px). Now it is at 805px.
- Mobile board position: measured `#board` bounding box on main and on the branch at 375×812. Both give `{x:16, y:371, w:343, h:343}`.
- `npm run check` passes; full Playwright suite passes (50/50).

## Not verified
- Screen-reader announcement of `#status` now that it sits inside a section that is unhidden at the same moment. `#announce` still carries the live announcement, but I didn't test this with a real screen reader.
- The mobile board position is not pinned by a test. A hard-coded y value would be brittle. I checked it by hand against main (see above).
- On mobile the stats label "Wins at par" wraps to two lines and the panel's bottom padding goes past the fold (Share and stats are fully visible).
