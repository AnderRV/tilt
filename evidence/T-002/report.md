# T-002 — Board model and slide physics

## What changed
- `src/engine/board.ts`: pure engine, no DOM. `Board` = 8×8 row-major array of `number | null` (colour index or empty) — plain JSON data.
- `tilt(board, direction)` slides every tile to the wall or the next tile; returns a new board, never mutates input.
- `serialize`/`deserialize` give a compact stable string key (`R.G...../...`-style, base36 colours) for the future solver's hashing; `equals` built on it.
- Helpers `fromStrings`/`toStrings`/`emptyBoard` for readable tests and later UI use.
- `tests/engine.test.ts`: unit + property tests.

## Verification
- **All 4 directions** — tests `left`, `right`, `up`, `down`.
- **Tiles stacking** — row and column cases, order preserved (`RGB.....` / `.....RGB`).
- **Tilt that changes nothing** — already-packed board tilted left/up, plus empty board.
- **Full row/column** — full row unchanged by left/right, drops intact on down; full column unchanged by up/down, moves intact on right.
- **Property test** — 1,000 seeded random boards (varying density, 6 colours, all 4 directions): colour multiset preserved; also checks idempotence.
- `npm run check` passes (typecheck + 11 tests).

## Not verified / notes
- No UI change, so no before/after screenshots.
