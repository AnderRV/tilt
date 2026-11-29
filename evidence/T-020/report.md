# T-020 report

## What changed
- `index.html`: `#board` and `#win` are wrapped in a `.play` container that is the same width as the board.
- `src/style.css`: at ≥900px wide, `#win` is absolutely positioned to the right of the board (240px wide, 24px gap). **Review fix:** `.play` now always reserves that space with `margin-right: 264px`. The board/panel pair is centred as one unit, so the panel's right edge is at W/2 + 372. That fits from 900px up (744px of content plus 32px of body padding is less than 900px). The board shifts left by a constant 132px on wide screens, so it still does not move when the player wins.
- `src/style.css`: **Review fix:** `#board` has `scroll-margin: 16px`. When focus scrolls the board into view, its bottom edge stays 16px above the viewport edge instead of touching it, so the green win outline (4px plus a 3px offset) is no longer clipped.
- `e2e/win-layout.spec.ts`: the spec runs at 1280×800, 1000×800, 900×800 and 375×812. Every size asserts that the board plus its 7px outline is inside the viewport and that `scrollWidth <= width`. At ≥900px it also asserts that `#share` is fully inside the viewport and that `window.scrollY` is the same before and after the winning tilt. That closes the gap where viewport-relative `boundingBox` checks could pass on a page that had scrolled.

## Verification
- **e2e at 1280×800:** after the winning tilt, `#share` and `#board` (including its outline) are fully inside the viewport and the page has not scrolled. Passing.
- **Overflow raised in review:** the 1000×800 and 900×800 runs assert no horizontal scroll and Share inside the viewport. Both pass.
- **Guardrails:** the board does not move on win (`toEqual` on its bounding box) at all four sizes, and there is no horizontal scroll at 375×812.
- **Test runs:** the full Playwright suite passes (22/22) and `npm run check` passes.
- **Screenshots:** `before-desktop.png` and `before-mobile.png` were captured for this ticket from `main`, using a temporary detached worktree in the scratchpad that I removed afterwards. They come from main's own `win-layout` spec. `after-desktop.png`, `after-mobile.png`, `after-1000.png` and `after-900.png` come from this branch.

## Could not verify / notes
- The page is still about 942px tall at 1280×800. Focusing the board on load scrolls it down by about 140px, which cuts off the heading and the day controls. That was already true on main, and the board, outline and Share are all fully visible after the scroll. Making the whole page fit 800px means shrinking or redesigning the HUD (about 200px tall). That is a product/look decision, so it stays in `new-tickets/desktop-page-scrolls.md`.
- Port 4173 was taken by another process, so I ran Playwright against ports 4273/4274 by temporarily editing the config. I reverted the edit and committed nothing from it.
