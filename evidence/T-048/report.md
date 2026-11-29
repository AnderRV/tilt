# T-048 — Correct the par wording in How to play

## What changed
- `index.html`: the help line now reads "**Par** is the fewest tilts possible. Can you match it?" (was "the tilts a good solve takes. Try to match it.").
- `e2e/help.spec.ts`: new test asserting the dialog no longer contains "a good solve" and does say "Par is the fewest tilts possible."
- Audited other par mentions: the share text "(par N)", the win/stats label "Wins at par", the aria-label "Par" and the announcement "Par N." only name the number and make no claim about it, so nothing else needed changing.

## Verification
- Test asserts the help text no longer says "a good solve": `npx playwright test e2e/help.spec.ts`, 4/4 pass. `npm run check` passes.
- Screenshot of the dialog: `before.png` (main) and `after.png` (this branch), captured by the existing `SCREENSHOT_HELP` hook.

## Notes
- The "first visit" test was run once against the main text, only to capture `before.png`. It failed after the screenshot was taken. The failure was not investigated; on this branch the test passes.
