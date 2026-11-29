# T-040 — Stats dialog shows today's result + Share (decision B)

## What changed
- Stats dialog gains a "Today: solved in N tilts, par P." line and a Share button, shown only when today's puzzle is solved (from stored `lastDate`/`lastMoves`; no new storage).
- Hidden on unsolved days, on practice (other) days, and in `?today=` test mode.
- Share logic extracted into one `wireShare` helper used by both the win panel and the dialog (same `shareText`, same clipboard fallback).
- Inline win-panel stats unchanged (decision B keeps them).
- New e2e `e2e/stats-dialog.spec.ts`: section hidden before winning; after win + reload shows the right text; dialog Share copies the expected text.

## Verification
- Decision card answered (B) — implemented as described.
- Screenshots (1280×720, 2026-12-01 solved, after reload, dialog open): `before.png` (main: dialog = stats + Close only), `after.png` (branch: + today's result + Share), `after-unsolved.png` (branch, unsolved day: unchanged dialog).
- `npm run check` passes; e2e `stats-dialog`, `share`, `reload`, `a11y` (axe) pass.

## Not verified
- Full e2e suite not run; only the specs touching stats/share/a11y.
- Mobile-width screenshot of the dialog not taken.
