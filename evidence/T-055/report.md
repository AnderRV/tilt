# T-055 report — the midnight switch and real-day streaks

## What a player sees at midnight in an open tab
**Nothing changes.** The page works out "today" once, at load. At 00:00:30 UTC an open tab still shows yesterday's
puzzle under yesterday's label ("Tilt #20 · 20 Nov"), with no "practice" tag, no notice, and Next disabled.
If the player solves it after midnight, the win counts **for yesterday** (`lastDate` = yesterday), so the streak stays alive.
Reloading shows the new day's puzzle, unsolved, and winning it takes the streak to 2.
I did not change this behaviour. It is a product choice, so it is written up as a proposed ticket with options:
`runs/T-055/new-tickets/open-tab-after-midnight.md` (recommends B, a "new puzzle available" notice).

## What changed
- New `e2e/midnight.spec.ts`, which runs in chromium, webkit, iphone and firefox:
  - **Midnight**: `page.clock.install` at 23:59:30Z, open the page, `runFor(60s)` to 00:00:30Z on the same page (the spec checks that the page clock reaches 00:00:3x), then checks that the label is unchanged, there is no practice tag and Next is disabled. A late win is stored under the old date. After a reload the new day shows and the streak goes to 2.
  - **Streak**: wins on 22 Nov, 23 Nov (reload) and 25 Nov (reload, skipping 24 Nov). Streak goes 1 → 2 → 1 and played goes 1 → 2 → 3. Before the third win, the Stats dialog shows streak 0 and played 2. Reloading the same day after each win neither counts the win again nor changes the streak.
- No changes to app code. I found no streak bugs.

## Verification
- New e2e specs pass in all four browsers: `npm run e2e -- midnight --repeat-each=3` gave 24/24 passes, with no flakes.
- The full e2e suite passes: 248/248.
- `npm run check` passes: typecheck, lint, 69 unit tests, build and budget.
- No screenshots, because nothing visible changed (tests only).

## Notes / could not verify
- Real browsers suspend timers in background tabs. Playwright's clock runs a foreground page, so a tab that is hidden across midnight and shown again was not tested. With the current code it behaves the same way, because nothing reacts to time passing. The proposed ticket covers it.
- Test detail: closing the Stats dialog with Escape hides it before the async `close` event hands focus back to the board. An arrow pressed in that gap lands on the Stats button and is ignored (T-022). The spec waits for the board to have focus. A real player would only notice this with superhuman timing.
