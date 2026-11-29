# T-023 report: fit the game at 1280×800

## What changed
- Added a `@media (min-width: 900px) and (max-height: 960px)` block to `src/style.css` that tightens vertical spacing (body padding, h1 size/margins, controls, HUD padding, status margin).
- Shrunk the HUD target preview from 160px to 112px in that range (same content, smaller).
- Capped the board (and `.play`) width at `calc(100vh - 336px)`, so the board shrinks to fit shorter desktop viewports (464px at 800px tall, was 480px).
- New e2e `e2e/fit-desktop.spec.ts`: at 1280×800, the page does not overflow, and after focusing the board and playing to a win, `scrollY` is 0 and `#board` and `#share` are inside the viewport.
- Mobile (≤420px) and tall-desktop layouts are unchanged.

## Verification
- Ticket's e2e: `e2e/fit-desktop.spec.ts` passes.
- Guardrail, board doesn't move on win: `e2e/win-layout.spec.ts` passes at all 4 sizes.
- Guardrail, no horizontal scroll at 375×812: covered by `win-layout.spec.ts` (mobile, `scrollWidth <= width`). It passes.
- `npm run check` passes, and so does the full e2e suite.
- Screenshots at 1280×800 with the board focused: `before.png` (main, scrolled) and `after.png` (branch, everything visible).

## Not verified
- Viewports between 900px and 960px tall that are also under 900px wide fall outside the media query. They are unchanged from main.
