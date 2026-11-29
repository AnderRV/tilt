# T-044 report

## What changed
- Found the race: on Escape the `<dialog>` hides and the browser restores focus to `#board` (focused before `showModal`) immediately, but the `close` event that calls `markHelpSeen()` fires in a later task. Both `toBeHidden()` and `toBeFocused()` could pass before the flag was stored, so `page.reload()` sometimes re-showed the dialog and the post-reload `toBeHidden()` (line 32) timed out.
- `e2e/help.spec.ts`: before reloading, poll `localStorage['tilt.help.seen.v1']` until it is `'1'`. This is an extra assertion (stronger test), not a sleep; no existing assertion changed.
- No app code changed.

## Verification
- Reproduced first: `npx playwright test --repeat-each 10 --workers 8` on the unchanged branch → 579 passed, 1 failed, at `help.spec.ts:32` (dialog visible after reload).
- After fix: `npx playwright test --repeat-each 10 --workers 8` → 580/580 passed. Extra stress: `help.spec.ts --repeat-each 50 --workers 10` → 200/200.
- `npm run check` passes.
- No visible change, so no before/after screenshots.

## Not verified
- Other browsers (suite runs Chromium only).
