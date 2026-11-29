# T-038 — How-to-play demo tiles look like the game

## What changed
- `index.html`: the demo is now a 5-well strip; tiles are `cell tile cN` elements with a `.sym` glyph (●, ■, ◆), the same markup `renderBoard` emits.
- `src/style.css`: the demo uses the board's slate background, `.cell` wells, `.tile::after` bevel and `--tile` palette; tile positions come from cell size + `--gap`.
- Reduced motion: still no animation; tiles render at their final (left-wall) position.
- `e2e/help.spec.ts`: new test checking demo tiles carry `cell tile cN` with a non-empty glyph, and that the demo background equals `#board`'s.
- `runs/T-038/shot.mjs`: screenshot helper (Node + Playwright, reduced motion).

## Verification
- Before/after screenshots: `before-desktop.png`, `before-mobile.png`, `after-desktop.png`, `after-mobile.png` in this folder (before was taken from the unchanged branch at main's state).
- E2E: `npx playwright test e2e/help.spec.ts` exits 0, including the new same-tile-class test and the existing tests (axe, focus).
- `npm run check` exits 0.

## Not verified
- I only checked the animated (non-reduced-motion) slide by reading the CSS. Screenshots use reduced motion so they come out the same every run.
