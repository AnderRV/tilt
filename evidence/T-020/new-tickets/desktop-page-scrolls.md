# Page scrolls ~126px at 1280×800 before the player does anything

## Goal
At 1280×800 the heading, day controls, HUD, Undo/Restart, status and board together are taller than the viewport, so the page scrolls (about 126px) when the board gets focus. The whole game, including the board, should fit at 1280×800 without scrolling.

## Guardrails
- `#board` must not move on win (`e2e/win-layout.spec.ts`).
- No horizontal scroll at 375×812.

## Verification
- e2e at 1280×800: `window.scrollY` is 0 after playing to a win, and `#board` and `#share` are inside the viewport.

## Out of scope
- Changing what the HUD or the win panel contains.
