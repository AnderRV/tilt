# After a reload, today's solved puzzle and the stats are gone from view
## Goal
A player who solved today's puzzle and reloads (or returns later that day) sees it as solved, with stats and Share, instead of a fresh board showing 0 / 0 / 0.
Steps: clock 2026-12-10, solve today's puzzle, reload. Board resets to 0 tilts, win panel hidden, although `localStorage['tilt.stats.v1']` still holds played=1. Stats are only shown inside the win panel, so they can't be seen without winning again.
Screenshots: `runs/T-014/desktop-06-after-reload.png`, `runs/T-014/mobile-06-after-reload.png`.
## Guardrails
- No backend; localStorage only, storage-safe like `src/meta/stats.ts`.
- Repeat wins on the same date still count once.
## Verification
- e2e: solve today, reload → win panel visible with Played 1, and Share works.
- Where stats appear on an unsolved day is a product choice → decision card.
## Out of scope
- Persisting unsolved games; practice days.
