# T-046 — Win panel clears the fold on phones

## What changed
- `src/style.css`: at ≤420px, the 30px spacer above the board (`.play { margin-top }`, kept by T-042 only to preserve the board's old position after `#status` moved into the win panel) is trimmed to 8px. The whole play column moves up 22px, so the win panel's bottom edge and the PLAYED / WINS AT PAR / STREAK labels now sit ~10px above the fold at 375×812.
- `e2e/win-layout.spec.ts`: new assertion at every tested size — the whole `#win` box ends at least 8px above the viewport bottom (not just Share).
- Board still does not move on win (spacer applies in both states); 421–899px layouts are unchanged.

## Verification
- New assertion failed first on main CSS at 375×812 (panel bottom 832 > 812), passes now at all four sizes.
- `npm run check`: passes (typecheck, lint, unit tests, build, budget).
- Full Playwright suite: 58/58 passed, incl. board-stays-put, target-size, desktop-center banner and mobile perf.
- Visual: `before.png` (T-042's `after-mobile.png`, i.e. main) vs `after.png` (this branch, 375×812): panel fully on screen with margin below.

## Not verified
- Shorter phones (e.g. 375×667) were not in scope; the panel still needs scrolling there.
