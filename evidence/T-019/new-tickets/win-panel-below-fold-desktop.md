# Share button is below the fold after winning on a 1280×800 desktop

## Goal
After T-019 the win panel sits below the board. At 1280×800 the page is ~920px tall, so after winning the stats and Share button are off screen until the player scrolls. The player should see that they can share without scrolling, and the board should still stay where it is (T-019).
Screenshot: `runs/T-019/after-desktop.png`.

## Guardrails
- `#board` must not move when the player wins (keep `e2e/win-layout.spec.ts` green).
- No horizontal scroll at 375×812.

## Verification
- e2e at 1280×800: after the winning tilt, `#share` is fully inside the viewport and `#board` is too.
- after.png at 1280×800 and 375×812.

## Out of scope
- Changing what the win panel contains.
