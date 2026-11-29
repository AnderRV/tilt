# "Previous day" keeps going back past launch day forever
## Goal
Set and enforce a lower bound for practice days. On launch day (2026-12-01), "Previous day" goes to 2026-11-30, labelled "Tilt preview (launches 2026-12-01) · 2026-11-30 (practice)". `?date=2025-01-01` is also accepted. The label is confusing because it calls the day a "preview" of a launch that has already happened, and the button is never disabled.
Steps: clock 2026-12-01, open `/`, click Previous day. Or open `/?date=2025-01-01`.
Screenshots: `runs/T-014/desktop-11-launch-prev.png`, `runs/T-014/mobile-11-launch-prev.png`.
## Guardrails
- Product choice (stop at #1, or allow practice on days before launch) → decision card.
- The preview of today's puzzle before 2026-12-01 must keep working.
## Verification
- e2e: on launch day, Previous day is disabled or behaves as decided; a `?date=` before the bound falls back to today.
## Out of scope
- Changing LAUNCH_DATE or the numbering.
