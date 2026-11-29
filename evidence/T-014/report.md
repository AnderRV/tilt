# T-014 — QA playtest report

## What changed
- Played the built game (`vite preview`) in Chromium at 1280×800 and at 375×812 with touch, using an exploratory Playwright script: `e2e/playtest.qa.ts`, run with `npx playwright test --config e2e/playtest.config.ts`.
- Saved screenshots for every scenario to `runs/T-014/*.png` and the raw state log to `runs/T-014/playtest-log.txt`.
- Filed 5 proposed tickets in `runs/T-014/new-tickets/`. Nothing in the game was fixed.
- The script is not a `*.spec.ts`. It passes on main, but it only logs state and takes screenshots instead of asserting, so it is kept out of the default e2e run. The proposed tickets name the assertions that should become real specs.

## Scenarios (the clock was fixed to the date shown)
| # | Scenario | Result | Screenshots | Ticket |
|---|---|---|---|---|
| 1 | Today's puzzle (2026-12-10) from first visit to win | Works. Win panel, status and stats show. Tilting after the win is ignored. **The board jumps ~117px down when the player wins and goes off screen on mobile.** | `desktop-01-first-visit`, `desktop-04-win`, `mobile-01-first-visit`, `mobile-04-win` | win-panel-pushes-board-offscreen |
| 2 | Wrong move, then recovery (opposite tilt ×2, Undo, Restart) | Works. Undo after a win reopens play, and winning again does not double-count stats. | `*-02-wrong-move`, `*-03-recovered` | none found |
| 3 | Another day (Previous day, practice win on 12-09) | Works. Labelled "(practice)", stats untouched. **Switching day mid-game throws away progress without warning.** | `*-08-previous-day`, `*-09-practice-win` | day-switch-discards-progress |
| 4 | Keyboard only | Tab order: Previous day → board (Next day, Undo and Restart are skipped while disabled, which is correct). On the board, logged move counts: 2 arrows → 2, Backspace → 1, `z` → 0, ArrowRight then `r` → 0, so Arrows, Backspace, Z and R all work. Shift+Tab from the board focuses Next day with a visible focus ring. Arrows also tilt while a button has focus (noted in the day-switch ticket). | `desktop-08b-keyboard-focus`, `mobile-08b-keyboard-focus` | covered in day-switch-discards-progress |
| 5 | Touch swipes (375×812, CDP touch events) | Solved today using only swipes. A tap does not tilt. No horizontal scroll. | `mobile-07-touch-solve` | none found |
| 6 | Share | With clipboard permission, shows "Copied!" and the clipboard is correct. Without it, the log records `#share-msg` = "Tilt #10 — 12 moves (par 5)\n🟩🟩🟩🟩🟩🟧🟧🟧🟧🟧🟧🟧" (the first run logged it empty because it read the element before the async clipboard call failed; the script now waits 200 ms). **The text says "moves" while the UI says "tilts".** | `*-05-share-fallback` | share-text-says-moves |
| 7 | Stats after a reload | **Solved state and stats disappear after a reload** (storage still has played=1). | `*-06-after-reload` | reload-loses-solved-state |
| 8 | Reduced motion | Right after one tilt, `document.getAnimations()` returns 30 `slide` animations with `no-preference` and 0 with `reduce` (both viewports), so the setting does turn the slide off. A streak across 12-10 → 12-11 showed 2. | `*-13-reduced-motion-streak` | none found |
| 9 | Before launch (real today, 2026-11-10) | Shows "Tilt preview (launches 2026-12-01)" and is playable. A `?date=` in the future and `?date=garbage` both fall back to today. | `*-10-pre-launch` | none found |
| 10 | Launch day and after (2026-12-01, 2027-06-01) | #183 on 2027-06-01 is correct. **On launch day, Previous day goes to 11-30 "preview … (practice)", and there is no lower bound at all (2025-01-01 is accepted).** | `*-11-launch-prev`, `*-12-post-launch` | prev-day-unbounded-before-launch |

## Verification
- All scenarios above were played. On the re-run after review, 9 tests in the script pass and 1 is skipped (touch on desktop, by design). The state for each step is in `playtest-log.txt`.
- I opened `mobile-04-win.png`, `desktop-05-share-fallback.png` and `mobile-08b-keyboard-focus.png` to confirm the layout shift, the share fallback and the focus ring by eye.
- `npm run check` passed (exit 0: 47/47 unit tests, build, budget). Output is saved in `check-output.txt`.

## Not verified
- Real mobile browsers (iOS Safari and Android Chrome). Touch was simulated through Chromium CDP.
- Screen-reader output: only the `#announce` text was read, not a real screen reader.
- The clipboard on a non-secure origin or without the API at all.
- Port 4173 was in use, so the playtest config uses 4199 with `reuseExistingServer`.
