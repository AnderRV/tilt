# T-019 report — Winning pushes the solved board below the fold

## What changed
- `index.html`: the win panel (`#win`: stats + Share) now sits **after** `#board` instead of before it, so showing it can no longer shift the board.
- `src/style.css`: `#win` margin flipped to `1rem 0 0.5rem` (space above it, now that it follows the board).
- `src/style.css`: `#status` uses `min-height: 22px; line-height: 22px` instead of `1.4em` (22.4px). The fractional height left the board bottom at 800.39px at 1280×800 after the load-time focus scroll, 0.39px past the viewport.
- New e2e `e2e/win-layout.spec.ts`: at 1280×800 and 375×812, on 2026-12-10, plays to one tilt before the solution, records `#board`'s bounding box, makes the winning tilt, and asserts the box is unchanged, fully inside the viewport, and that there is no horizontal scroll.

## Verification
- **Same `#board` box before and after the winning tilt, fully in the viewport (both sizes):** `win-layout.spec.ts` passes for both sizes. I ran it against main's `index.html`/`style.css` and it failed for both sizes (box changed), so the test catches the bug.
- **after.png for both sizes:** `runs/T-019/after-desktop.png`, `runs/T-019/after-mobile.png` (taken on the win). These are the "after" shots. For "before", use the T-014 shots, which show the same scenario on main: `runs/T-014/desktop-04-win.png`, `runs/T-014/mobile-04-win.png`.
- **No horizontal scroll at 375×812:** checked in the same spec (`scrollWidth <= 375`).
- `npm run check`: passes (47 unit tests, build, budget). Full e2e suite: 19/19 pass.

## Could not verify / notes
- No separate `before.png` from main: the spec fails on main before it reaches the screenshot. The T-014 screenshots cover it.
- Port 4173 was held by another process on this machine, so I ran e2e through an uncommitted local copy of the config on port 4719. Only the port was different.
- Side effect: at 1280×800 the win panel (stats, Share) now sits below the fold, so the player has to scroll to share. Filed as `new-tickets/win-panel-below-fold-desktop.md` rather than redesigning it here (out of scope).
