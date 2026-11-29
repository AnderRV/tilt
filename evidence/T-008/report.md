# T-008 — Visual polish and slide animation (direction A: warm paper)

## What changed
- `src/ui/render.ts`: new `slideOffsets(prev, next, dir)` works out how far each tile travelled. A tilt keeps tile order within each row or column, so no tile IDs are needed. `renderBoard` takes an optional `{ prev, dir }`, tags moved tiles with `.slide` and sets `--dx`/`--dy`.
- `src/main.ts`: passes the previous board and direction to `render` on each move.
- `src/style.css`: warm-paper restyle. Cream page with a soft radial highlight, slate board with a drop shadow, recessed wells, rounded "candy" tiles with an inner highlight and shadow, a HUD card, and bold rounded numerals for tilts and par. A ≤420px breakpoint shrinks spacing and the target preview for phones.
- Slide animation: 140ms CSS keyframe on the tile's `::after` colour layer, so the destination well stays visible while the tile is in flight. Under `prefers-reduced-motion: reduce` the animation is `none`, so moves are instant.
- The DOM state still updates immediately (the `data-color` and `.cell` structure is unchanged), so game logic and tests don't wait on animation.
- `tests/render.test.ts`: unit test for `slideOffsets` in all four directions.

## Verification
- **Before/after screenshots, desktop and 375×812:** `before.png`, `after.png`, `before-375.png` and `after-375.png` in this folder. All are of the 2026-12-01 puzzle; before is main, built from a detached worktree.
- **Mid-animation screenshot:** `mid-animation.png`. I slowed the duration to 4s through `--slide-ms`, pressed ArrowLeft and captured at 700ms. Tiles are visibly between cells.
- **Reduced motion:** In Playwright, `getComputedStyle(.slide, '::after').animationName` is `slide` with `reducedMotion: 'no-preference'` and `none` with `reducedMotion: 'reduce'`.
- **Existing e2e tests still pass unchanged:** `npx playwright test` gives 6/6 passed, and no e2e file was modified. The 375px no-horizontal-scroll check is included.
- `npm run check`: typecheck clean, 30/30 unit tests pass.
- No new dependencies (package.json untouched).

## Not verified
- Not tested on real mobile devices or in Safari or Firefox. Only Playwright Chromium was used.
