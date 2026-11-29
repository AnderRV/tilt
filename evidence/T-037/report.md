# T-037 — Button hierarchy

## What changed
- **Game actions (Undo, Restart):** solid slate buttons, semibold, white text. They are now the primary controls.
- **Meta actions (Stats, ?):** borderless ghost buttons in their own group, separated from the game actions by a thin vertical divider.
- **Day navigation:** compact 44×44 round chevron buttons (‹ ›), no border. The visible "Previous day"/"Next day" text moved into `.sr-only` spans, so the accessible names are unchanged.
- **Disabled state:** no border, no fill, opacity 0.35. This replaces the old outline with grey text.
- Explicit `:focus-visible` ring on control buttons (3px blue, the same colour as the board ring). Tighter gaps under 420px so the row fits on a 390px phone.
- Removed the T-032 rule that put the date label on its own row on phones. With chevron-only buttons it fits on one line.

## Verification
- **Before/after screenshots, desktop and mobile:** `before-{desktop,mobile}.png` (main) and `after-{desktop,mobile}.png` (start state, Undo/Restart disabled, Next day disabled). `after-*-mid.png` shows the state after one tilt, where the solid game buttons appear. All were taken with `shot.mjs` at a fixed date with the help dialog closed. `before-*-mid.png` was not taken.
- **Axe colour contrast:** `e2e/a11y.spec.ts` "axe reports no serious or critical violations" passes. Disabled buttons are exempt from the WCAG contrast rule.
- **Guardrails:** `e2e/a11y.spec.ts` and `e2e/button-focus.spec.ts` pass, along with playday, undo and help. Accessible names and `aria-keyshortcuts` are unchanged. Every control is still ≥44px tall, and the chevrons are 44×44. No icon dependency: the chevrons are text glyphs.
- `npm run check` passes. Full `playwright test`: 46/46 on rerun.

## Not verified / notes
- On the first full-suite run, `help.spec.ts` "first visit shows How to play…" failed once, then passed 10/10 with `--repeat-each 5` and on a full rerun. It looks like a timing flake under parallel load. I did not check whether it also happens on main. Filed in `new-tickets/help-spec-flake.md`.
- Hover states were not screenshotted.
