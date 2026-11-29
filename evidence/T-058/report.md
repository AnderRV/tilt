# T-058 report — open tab after midnight UTC (decision B: notice)

## What changed
- When the UTC day changes in an open tab, a notice appears above the title: **"A new puzzle is available."** with a **Play it** button (`#new-day`, `role="status"` so screen readers announce it).
- The current game is untouched. It keeps its label and Next stays disabled, and a win still counts for the day the tab was opened (`today` is still fixed at load, by design).
- **Play it** loads the page for the new day and drops any `?date=`, so a player on a practice day also lands on the new daily puzzle.
- Detection (`src/main.ts`): a `setTimeout` set for the next UTC midnight (+1 s) covers a visible tab. `visibilitychange` and `focus` cover a tab whose timers were suspended while hidden. The check is skipped in test mode (`?today=`).
- The notice is `position: sticky` at the top. On phones the page scrolls to the focused board, past the title, so without this the notice was off screen (first phone screenshot). While the page is scrolled, it covers the day-label row, which is stale by then anyway.
- `scripts/shots-T058.mjs` takes the before/after screenshots below.

## Verification
- **Extend `e2e/midnight.spec.ts` (23:59:30 → 00:00:30 on an open page, all four browsers):** the first test now checks that the notice is hidden before midnight. After midnight it checks that the notice is visible and in the viewport, that the label and "no practice" tag are unchanged, and that Next is disabled. It then checks that a late win is stored under the old date. Clicking **Play it** shows the new day, unsolved and without the notice, and winning it takes the streak to 2. The test passes in chromium, webkit, iphone and firefox.
- **Tab hidden across midnight:** this is a new test. It opens a practice day at 23:59:30 and fakes `document.visibilityState = 'hidden'`. It then uses `clock.setSystemTime` to jump to 07:00 the next day, which fires no timers, the same as a suspended tab. At that point it checks that the notice is still hidden. It then switches to `visible` and checks that the notice appears and the practice game is unchanged. **Play it** loads the new day with no `?date=`. The test passes in all four browsers.
- Another new test checks that test mode (`?today=`) never shows the notice.
- `npm run check` passes. The full e2e suite passes: 264/264, including a11y and the layout specs.
- Screenshots of a tab opened at 23:59:30 and viewed at 00:00:30: `before.png` / `after.png` (1280×800) and `before-phone.png` / `after-phone.png` (iPhone 13). The before build is this branch without the `#new-day` element. Without that element the code takes the same path as `main`; I could not check out `main` files in this environment.

## Could not verify / notes
- Real background-tab timer suspension is simulated: the test fakes the visibility state and jumps the clock without firing timers. It was not observed in a real backgrounded browser.
- **Play it** reloads the page, so an unfinished game for the old day (or a practice day) in that tab is lost when the player chooses to switch. A finished win is already saved. This matches the decision (the player chooses when to switch), but there is no "are you sure".
