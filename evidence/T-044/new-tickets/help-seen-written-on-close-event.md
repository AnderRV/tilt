# Help "seen" flag can be lost if the page unloads right after closing

## Goal
`markHelpSeen()` runs in the dialog's async `close` event. A player who closes How to play and reloads/navigates in the same instant can see it again. Store the flag synchronously where the close is initiated (or in `cancel` + the Play button handler) so it never depends on the queued event.

## Guardrails
- Keep the close-event path as a fallback; no change in look or behaviour otherwise.

## Verification
- e2e: close via Escape and via Play, reload immediately (no storage poll), dialog stays hidden; `--repeat-each 20` green.

## Out of scope
- Stats dialog.
