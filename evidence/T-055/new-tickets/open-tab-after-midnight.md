# An open tab keeps yesterday's puzzle after midnight UTC

## Goal
Decide what a player with Tilt left open sees when the UTC day changes. Today (proven in `e2e/midnight.spec.ts`, T-055):
the page computes "today" once at load. At 00:00:30 UTC the open tab still shows yesterday's puzzle with
yesterday's label, no "practice" tag, no notice, and Next disabled. Solving it then still counts — as a win for
yesterday (so a late finisher keeps their streak). Only a reload shows the new puzzle.
Risk: a player who solved yesterday and left the tab open sees "solved" the next morning and may not realise there is a new puzzle.

Options for the owner:
- A) Auto-switch: on midnight (timer + `visibilitychange`), load the new day. Simple for players; can yank an in-progress puzzle away mid-game.
- B) Notice: show "A new puzzle is available" with a button that loads it; the current game stays playable and counts for its own day. Respects in-progress games; one extra element.
- C) Leave it: reload is enough; document the behaviour. No work; the stale-"solved" morning case stays.
Recommendation: B — it keeps late finishers' streaks and still tells the player there is a new puzzle.

## Guardrails
- Keep the UTC day by design; the puzzle in progress must keep counting for its own date.
- No new dependencies.

## Verification
- Extend `e2e/midnight.spec.ts` (Playwright clock: 23:59:30 → 00:00:30 on an open page) to assert the chosen behaviour in all four browsers.
- Also cover a tab that was hidden across midnight and becomes visible again.

## Out of scope
- Time zones other than UTC.
