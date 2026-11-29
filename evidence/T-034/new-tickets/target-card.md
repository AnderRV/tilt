# Target card: tiny target preview and dead space

## Goal
The target is the goal of the game, but it renders as a ~110px thumbnail (cells ~13px, glyphs barely legible) on the left of the card, with a large empty block between it and TILTS/PAR (`runs/T-034/desktop-1-start.png`, `runs/T-034/mobile-1-start.png`). Enlarge the preview (cells ≥ 20px desktop, ≥ 16px mobile) and place TILTS/PAR directly beside it so the card has no empty area.

## Guardrails
- Board must not move between start and win (`e2e/win-layout.spec.ts` stays green); page still fits 1280×800 without scrolling.
- No palette or font changes.

## Verification
- Before/after screenshots at 1280×800 and 375×812 in `runs/<ID>/`.
- E2E: target preview cell width ≥ 20px at 1280×800 and ≥ 16px at 375×812.

## Out of scope
- Changing what the target shows.
