# Desktop win panel floats off to the right of the board

## Goal
On a win at 1280×800 the stats + Share block appears to the right of the board, small, top-aligned and unanchored (`runs/T-034/desktop-3-won.png`). The page turns lopsided and Share, the main post-win action, is easy to miss. "Solved in 12 tilts!" is squeezed between the controls and the board. Group the result message, stats and Share into one win panel, with Share as the dominant button (larger, full panel width), and centre the panel vertically against the board.

## Guardrails
- Board does not move on win; Share is visible without scrolling at ≥ 900px wide (`e2e/win-layout.spec.ts`).
- Mobile layout (panel below board) keeps its position; only styling is aligned.

## Verification
- Before/after `won` screenshots at 1280×800 and 375×812 in `runs/<ID>/`.

## Out of scope
- Share text or stats logic.
