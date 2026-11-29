# Button hierarchy: every button has the same weight

## Goal
Previous day, Next day, Undo, Restart, Stats and ? are identical outlined buttons, so nothing reads as primary and the controls row competes with the target card (`runs/T-034/desktop-1-start.png`, `runs/T-034/mobile-1-start.png`). Disabled buttons (Undo/Restart at start, Next day) differ only by grey text. Give game actions (Undo, Restart) one style, meta actions (Stats, ?) a lighter style grouped apart from them, and day navigation a compact chevron style. Make the disabled state clearly distinct (no border, reduced opacity).

## Guardrails
- Keep focus rings, accessible names and keyboard shortcuts (`e2e/a11y.spec.ts`, `e2e/button-focus.spec.ts` stay green).
- Touch targets ≥ 44px on mobile. No icon dependency.

## Verification
- Before/after screenshots desktop + mobile in `runs/<ID>/`.
- Axe colour-contrast check still passes.

## Out of scope
- New buttons or actions.
