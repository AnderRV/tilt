# T-030 — How to play, for first-time players

## What changed
- New `#help-dialog` (native `<dialog>`, `showModal`): 5 short lines (tilt, slide rule, target, par, undo/restart with keys) plus a tiny animated mini-board (three tiles sliding to the wall; static under `prefers-reduced-motion`).
- Shown automatically on first visit; closing it (Play button, Escape) stores `tilt.help.seen.v1` in localStorage via `src/meta/help.ts`, with every access wrapped in try/catch (no storage → the dialog just shows each visit, game still works).
- New "?" button (accessible name "How to play") next to Stats reopens it.
- Arrow/undo/restart keys and the click-refocus handler ignore input while either dialog is open; focus returns to the board on close (same as Stats).
- `playwright.config.ts` now starts every spec as a returning player (seen flag in `storageState`) so play-focused specs are unaffected; `e2e/help.spec.ts` clears it.

## Verification
- e2e (`e2e/help.spec.ts`): first visit shows the dialog; arrows don't tilt under it; Escape closes it and focuses the board; reload doesn't show it; "?" reopens it; Play closes it. A second test throws on `localStorage` access and checks the dialog still opens/closes and the board gets focus.
- axe: run with the help dialog open in `help.spec.ts` → zero serious/critical; existing `a11y.spec.ts` still passes. Full suite: 37/37 pass. `npm run check` passes.
- Focus trap/Escape: provided by native modal `<dialog>`, same as the Stats dialog.
- Screenshots: `after-desktop.png` (1280×800), `after-mobile.png` (375×812).

## Not verified
- `before.png` not captured: serving a build of `main` was blocked by sandbox permissions in this run. Main's screen is the game screen with no dialog and no "?" button (visible behind the dialog in the after shots).
- The ~20-second reading time is a judgement call, not measured.
