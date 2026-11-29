# Stats dialog duplicates the on-page stats

## Goal
After a win, PLAYED / WINS AT PAR / STREAK appear both on the page and in the Stats dialog (`runs/T-034/desktop-4-stats.png`); the dialog adds nothing and offers only Close. Either drop the inline stats in favour of the dialog, or make the dialog worth opening (today's result + Share when solved). This is a product call: open a decision card first.

## Guardrails
- No new stored data beyond what localStorage holds today.

## Verification
- Decision card answered; then before/after stats screenshots in `runs/<ID>/`.

## Out of scope
- New stats (histograms etc.) unless the decision says so.
