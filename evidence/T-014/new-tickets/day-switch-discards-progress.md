# Switching day silently throws away an in-progress game
## Goal
A player partway through today's puzzle who clicks "Previous day" (or presses Enter while that button has focus) loses their tilts. There is no warning and no way back: going back with Next day starts today again at 0.
Steps: clock 2026-12-10, open `/`, tilt once, focus "Previous day", press Enter, then click Next day. Today shows 0 tilts.
Screenshot: `runs/T-014/desktop-08-previous-day.png`.
Note: arrow keys still tilt the board while a day button has focus (the key handler is global), so it is easy to tilt and then press Enter by accident.
## Guardrails
- Product choice (keep each day's progress in memory, ask to confirm, or leave as is) → decision card.
## Verification
- e2e: tilt today, go to the previous day, come back → the result matches the decision.
## Out of scope
- Keeping progress across reloads.
