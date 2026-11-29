# T-032 report: puzzle label and readable dates

## What changed
- New `displayLabel(puzzle, locale?)` and `shortDate()` in `src/engine/daily.ts`: "Tilt #10 · 10 Dec" after launch, "Preview · launches 1 Dec" before. Dates use `Intl.DateTimeFormat` in the player's locale with `timeZone: 'UTC'`, so the UTC puzzle date never shifts by a day.
- The on-screen label (`#puzzle-no`) uses it; practice days append " · practice" (replaces " · 2026-12-20 (practice)").
- `puzzleLabel()` is unchanged and still feeds the share text, so the share format is unchanged.
- CSS: the label is `nowrap`; below 480px wide it gets its own row above the Previous/Next day buttons (the label was squeezed between them into ~100px, so even the short label wrapped). This adds about one label line of height on phones; the whole board still fits at 375×812.
- Playwright pins `locale: 'en-GB'` so label assertions are stable; e2e expectations updated to the new text.

## Verification
- Unit tests (`tests/label.test.ts`): pre-launch (11 Nov, 30 Nov), launch day (1 Dec), after (10 Dec, 1 Jan 2027) in en-GB, en-US and es-ES; plus share label still "Tilt #10". `npm run check` passes.
- Off-by-one guardrail (review fix): a second suite sets `process.env.TZ` to America/Los_Angeles, America/Sao_Paulo, Pacific/Kiritimati and Asia/Tokyo. It asserts the zone is active (non-zero offset). It then labels real instants near UTC midnight via `dailyPuzzle(now)`: 30 Nov 23:30Z → "Preview · launches 1 Dec", 1 Dec 00:30Z → "Tilt #1 · 1 Dec", and 10 Dec 23:59Z → "Tilt #10 · 10 Dec", in all three locales. Mutation check: with `timeZone: 'UTC'` removed from `shortDate`, the two UTC-minus zones fail (they show "30 Nov"). With it restored, all 10 tests pass.
- e2e (`e2e/label.spec.ts`, tightened): at 375px the label's content height (box minus padding and border) is within 2px of one line box. The label has `line-height: normal`, so the line box is measured from a hidden one-character clone with the same font, not guessed. Covers before launch, after launch and a practice day. Full e2e suite: 45 passed, 0 failed.
- Screenshots (review fix): `before-*.png` are now rendered from main. I built main in a separate detached worktree with `node node_modules/vite/bin/vite.js build` and served it with `vite preview`. Then I ran `runs/T-032/shots.mjs` against it, with the same URLs (`?today=2026-11-11`, `?today=2026-12-10`), viewports (1280×800, 375×812) and localStorage setup as `after-*.png`. `after-*.png` were re-rendered the same way from this branch's build (byte-identical to the previous ones). Before at 375px: "TILT PREVIEW (LAUNCHES 2026-12-01)" over 4 lines, squeezed between the day buttons. After: one line. Both render in headless Chromium's default en-US locale ("Dec 1").

## Could not verify / notes
- The screen-reader announcement on day change still uses `puzzleLabel` plus the ISO date. That was left as is because the ticket is about the visible label.
