# T-017 report

## What changed
- `src/meta/stats.ts`: stats now also store `lastMoves` (tilts of the win on `lastDate`); loading stays storage-safe and old saved data without it still loads.
- `src/main.ts`: on load, if today's win is already stored, the game starts solved: board in the target layout, tilt count restored, win panel with stats and Share shown. Undo/Restart are disabled because there is no history to go back to.
- Repeat wins still count once (`recordWin` is unchanged and idempotent per date). Tilts on a restored board do nothing because the game is already won.
- Decision C: a **Stats** button next to Undo/Restart opens a native `<dialog>` with Played / Wins at par / Streak. It closes with Close or Esc, and board keys are ignored while it is open.
- New e2e `e2e/reload.spec.ts`; dialog styling in `src/style.css`.

## Verification
- **e2e: solve today, reload → win panel visible with Played 1, and Share works.** `reload.spec.ts` test 1 (clock 2026-12-10) solves, reloads, then asserts the win panel is visible, `#stat-played` = 1, the tilt count is restored, and Share writes a message. It then tilts and reloads again and checks Played is still 1.
- **Stats on an unsolved day (decision C).** `reload.spec.ts` test 2 seeds stats, checks the win panel is hidden, opens the Stats dialog by role/name, checks the values, and closes it with Esc.
- `npm run check` passes (47 unit tests, build, budget). All 24 Playwright tests pass, including the a11y (axe) suite.
- Screenshots: `before.png` (main behaviour, taken from `runs/T-014/desktop-06-after-reload.png`), `after.png` (after reload, solved), `after-stats-dialog.png`.

## Not verified
- `before.png` was reused from T-014 and not re-captured from main. It shows the same bug at the same date.
- Mobile screenshots were not re-taken for this ticket.
