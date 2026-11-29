# T-022 report — arrow keys while a button has focus (decision C)

## What changed
- `src/main.ts`: the global keydown handler ignores arrow keys when the event target is a `<button>`, so a tilt can't be followed by an accidental Enter on that button. `z`/Backspace/`r` are unchanged.
- `src/main.ts`: a mouse/touch click on any button (`event.detail > 0`) moves focus back to the board, so mouse players keep tilting with arrows without an extra click. Keyboard activation (Enter/Space, `detail === 0`) leaves focus on the button, as decided for Tab users.
- Closing the stats dialog returns focus to the board.
- New `e2e/button-focus.spec.ts` covers both behaviours.
- `e2e/playday.spec.ts`: the test that pressed Enter on "Previous day" and then an arrow now focuses the board first. Its old assumption (arrows tilt while the button has focus) is exactly what the decision changed. Its assertions are unchanged.

## Verification
- e2e: focus "Previous day" and press all four arrows → tilts stay at 0 and the button keeps focus (`button-focus.spec.ts`, test 1). Passes.
- Guardrail "tilt without clicking the board first": click "Previous day" → the button loses focus and arrows tilt (test 2). Passes. Page load still focuses the board (existing specs pass).
- `npm run check` passes. Full Playwright suite: 30/30 pass.

## Not verified / notes
- No screenshots: nothing visible changes apart from where the focus ring sits after a click.
- The tests pin the clock to 2027-06-01. On launch day "Previous day" is disabled and can't take focus.
