# Winning pushes the solved board below the fold
## Goal
When the player wins, the board they just solved stays on screen. Now the win panel is inserted above the board, so the board jumps down ~117px (desktop y 320→437, mobile 397→514). At 375×812 the board bottom moves to 857px, past the viewport. At 1280×800 most of the board leaves the screen, and the share fallback text pushes it further.
Steps: clock 2026-12-10, open `/`, solve, compare the board position before and after.
Screenshots: `runs/T-014/mobile-04-win.png`, `runs/T-014/desktop-04-win.png`, `runs/T-014/desktop-05-share-fallback.png`.
## Guardrails
- The board does not move when the player wins; no horizontal scroll at 375×812.
## Verification
- e2e at 1280×800 and 375×812: `#board` bounding box is the same before and after the winning tilt, and fully inside the viewport.
- after.png for both sizes.
## Out of scope
- Redesigning the win panel's content.
