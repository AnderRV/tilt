# T-003 report — Render the board and tilt with keys and swipes

Built on main after T-002 merged (owner's decision A).

## What changed
- `index.html` + `src/style.css`: 8×8 board in a CSS grid, `width: min(100%, 480px)`, square, fits 375px.
- `src/ui/render.ts`: renders a `Board` to DOM cells (`data-color` per tile). No rules.
- `src/ui/input.ts`: maps Arrow keys / WASD and swipe deltas (dominant axis, ≥30px) to a `Direction`.
- `src/ui/start.ts`: hard-coded starting board via the engine's `fromStrings`.
- `src/main.ts`: wires input → engine `tilt()` → render. All movement comes from the T-002 engine.
- Tests: `tests/input.test.ts` (unit), `e2e/board.spec.ts` (Playwright).

## Verification
- **Playwright ArrowLeft test**: `e2e/board.spec.ts` reads the DOM board, presses ArrowLeft, asserts it equals `toStrings(tilt(START, 'left'))`. Passes.
- **Swipe + 375px**: second e2e test sets 375×812, does a pointer drag upward, asserts board equals `tilt(START, 'up')` and `scrollWidth <= 375`. Passes.
- **Screenshots**: `before.png` (main, desktop), `after.png` (desktop, after ArrowLeft), `after-mobile.png` (375×812, after swipe up).
- `npm run check`: 13 tests pass. `npx playwright test`: 3 pass.

## Not verified
- Swipe tested with mouse-driven pointer events, not a real touch device (pointer events cover both; `touch-action: none` set).
- `src/main.ts` guards `document` so the existing node smoke test can still import `APP_NAME`.
