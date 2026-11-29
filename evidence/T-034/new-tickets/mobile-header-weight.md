# Mobile: day navigation dominates the top of the screen

## Goal
At 375×812 two large Previous/Next day buttons sit between the title and the target and pull the eye before the puzzle does (`runs/T-034/mobile-1-start.png`); the puzzle label "TILT #10 · 10 DEC" is small grey text above them. Put the label between compact ‹ › buttons on one row (as on desktop) so the target card moves up.

## Guardrails
- Accessible names stay "Previous day" / "Next day"; touch targets ≥ 44px; `e2e/label.spec.ts` stays green.

## Verification
- Before/after mobile start screenshots; target card top moves up by ≥ 30px.

## Out of scope
- Desktop header.
