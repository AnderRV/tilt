# T-010 — Accessibility pass

## What changed
- Every tile shows a symbol as well as its colour (`SYMBOLS` in `src/ui/render.ts`: ● ▲ ■ ◆ ★ ✚ ♥ ○). The board and the target use the same encoding. The symbol slides with the tile and respects `prefers-reduced-motion`.
- The board can take focus (`tabindex=0`, `role="application"`, an aria-label that explains the arrow keys). It gets focus on load and has a visible blue `:focus-visible` ring.
- A new visually hidden live region `#announce` reads out each move ("Tilted left. 2 tilts.") and the win ("Tilted up. Solved in 3 tilts!"). The existing `#status` region still announces the win.
- `#target` now has `role="img"`. Before, its aria-label was not allowed on a plain div, which axe flags as serious.
- Added `@axe-core/playwright` as a dev dependency (named by the ticket) and the new spec `e2e/a11y.spec.ts`.

## Verification
- **Axe, zero serious or critical:** `e2e/a11y.spec.ts` › "axe reports no serious or critical violations" runs axe on load and again after a move. It passes.
- **Full puzzle by keyboard only:** "full puzzle playable with keyboard only…" checks that the board has focus on load, is in the tab order and has a non-`none` outline. It then plays the 2026-12-01 puzzle to the win with arrow keys only, and checks the live-region text after the first move and after the win.
- **Colour-blind distinguishable:** "tiles and target carry a distinct symbol per colour" checks that each colour maps to exactly one symbol, on both the board and the target. `after-greyscale.png` is the page with `filter: grayscale(1)`. Every tile type is still distinguishable by its symbol.
- `npm run check`: 31/31 unit tests pass, including a new test that the 8 symbols are distinct. `npx playwright test`: 9/9 pass.
- Screenshots: `before.png` (main) and `after.png` (this branch, board focused, symbols showing).

## Not verified
- Not tested with a real screen reader (VoiceOver or NVDA). The live region was checked by its DOM text only.
- The symbols are Unicode glyphs, so their exact look depends on the platform font. They were checked on macOS Chromium only.

## Review fixes (round 2)
- **Target legibility:** `#target` went from 96px to 160px wide (136px on mobile), and the target glyphs from 7px to 13px (11px on mobile). `after-greyscale-target.png` is a crop of the target under `grayscale(1)`. Each symbol (✚ ■ ★ ▲ ● ○ …) can be read in it.
- **Axe on the won state:** the full-puzzle keyboard test now runs the same axe check (zero serious or critical) after the solve, with `body.won` and the win message showing. It passes.
- **Greyscale screenshot:** `after-greyscale.png` is now a full-page shot taken after the keyboard solve. The title, target, HUD, win message and the whole board are all in it.
- **Pluralisation:** a `solvedText(n)` helper in `src/main.ts` builds both `#status` and `#announce`, so 1 tilt reads "Solved in 1 tilt!". `e2e/a11y.spec.ts` and `e2e/win.spec.ts` now expect the singular/plural form.
- **Focus ring after the win:** removed the no-op `body.won #board:focus-visible` rule. `#board:focus-visible` (blue) still wins over the green `body.won #board` outline. The test now checks that the board still has focus and a non-`none` outline after the win.
- `npm run check`: 31/31 pass. `npx playwright test`: 9/9 pass.
