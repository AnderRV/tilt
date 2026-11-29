# Share text says "moves" while the game says "tilts"
## Goal
Use the same word everywhere. The UI shows "TILTS" and "Solved in 12 tilts!", but the copied share text reads "Tilt #10 — 12 moves (par 5)".
Steps: clock 2026-12-10, solve, click Share, read the clipboard.
Screenshot: `runs/T-014/desktop-05-share-fallback.png`.
## Guardrails
- Share text stays short; the emoji grid is unchanged.
## Verification
- A unit test asserts the "tilts" wording, including the singular "1 tilt".
## Out of scope
- Other changes to the share format.
