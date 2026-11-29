# T-031 — Desktop layout: centered and above the fold

## What changed
- At ≥1040px the `.play` column no longer reserves 264px on the right, so the board is centred under the header. The win panel still sits beside the board (there's room on both sides), so nothing moves on win. Between 900 and 1039px the old right reservation stays, so the panel can't overflow.
- The short-desktop height budget went from `100vh - 336px` to `100vh - 352px`, which brings the bottom row and the board's shadow and outline fully into view.
- The test-mode banner moved out of `position: fixed` (bottom, over the board) and into normal flow above the title. `body.test-mode` sets `--banner: 32px`, and the board shrinks by that much so everything still fits.
- New e2e test `e2e/desktop-center.spec.ts`.

## Verification
- **Centred and fully in the viewport at 1280×800 and 1440×900:** `e2e/desktop-center.spec.ts` checks that the board's centre is within ±4px of both the viewport centre and the title's centre, that its box is inside the viewport, that there's no page scroll, and that the HUD and every control are above the fold. Each size runs with and without `?today=`. It failed on main (4/4) and passes on this branch.
- **Banner never overlaps the board or controls:** the same spec checks rectangle intersection with `#board`, the control row and the day row on desktop, plus a 375×812 test for the board.
- **No regression on mobile or elsewhere:** the full e2e suite passes (42/42), including `fit-desktop`, `win-layout` and `perf` (the CLS check). `npm run check` passes.
- **Screenshots:** `before-*.png` and `after-*.png` at 1280×800, 1440×900 and 375×812, each in normal and test mode. They were made with `runs/T-031/shots.mjs` against `vite preview`.

## Not verified
- Widths between 900 and 1039px keep the old left-of-centre offset. That's on purpose: the panel needs the room there, and the ticket names only 1280 and 1440.
