# T-009 — Share result and local stats

## What changed
- `src/meta/share.ts`: `shareText(label, moves, par)` → `"Tilt #12 — 6 moves (par 5)"` + one emoji per move (🟩 up to par, 🟧 for each move over par).
- `src/meta/stats.ts`: pure `recordWin` / `currentStreak` (played, wins at par, streak, last win date) plus `loadStats` / `saveStats` on localStorage, all wrapped in try/catch so blocked or corrupt storage falls back to empty stats and the game keeps working.
- Win panel in `index.html` + `src/main.ts`: on the move that solves the puzzle, record the win, then show Played / Wins at par / Streak and a Share button that copies the text to the clipboard ("Copied!"; if clipboard fails, the text is shown so it can be copied by hand).
- Rules: one win per UTC day counts (replays the same day change nothing); a streak continues on consecutive days and shows 0 once a full day is missed.
- No network calls, no new dependencies.

## Verification
- Unit tests (`tests/meta.test.ts`): share text (over par, under par, singular), streak across consecutive days and a year boundary, reset after a missed day, same-day idempotence, and unavailable/corrupt storage. `npm run check`: 40/40 pass.
- e2e (`e2e/share.spec.ts`): win the 2026-12-01 puzzle, check the stats, click Share, read the clipboard, and confirm it equals `shareText('Tilt #1', n, par)`. Full Playwright suite: 10/10 pass.
- Screenshots: `before.png` (main, win state) and `after.png` (win screen with stats and share).

## Not verified
- Clipboard fallback path (permission denied) only by reading the code; no real-device mobile share test.
- "Played" only counts wins, because the game has no loss or give-up state.
