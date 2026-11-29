# T-034 — Design review pass

## Verdict
Shippable, not polished. The board itself is strong: clear dark well, bevelled tiles with distinct glyphs (colour-blind safe), stable layout, no scroll at 1280×800. What lets it down is everything around the board: the target (the actual goal) is the smallest thing on screen, every button has the same weight, and the desktop win state looks unplanned. None are blockers; tickets 1–3 are what a player would notice on day one.

## Screenshots
Puzzle of 2026-12-10, fixed clock, returning player. Captured with a throwaway Playwright spec (not committed; no code changed).

| State | Desktop 1280×800 | Mobile 375×812 |
|---|---|---|
| Start | ![](desktop-1-start.png) | ![](mobile-1-start.png) |
| Mid-game (1 tilt) | ![](desktop-2-mid.png) | ![](mobile-2-mid.png) |
| Won | ![](desktop-3-won.png) | ![](mobile-3-won.png) |
| Stats dialog | ![](desktop-4-stats.png) | ![](mobile-4-stats.png) |
| How to play | ![](desktop-5-help.png) | ![](mobile-5-help.png) |

## What works
- Board: good contrast, tiles + glyphs readable, win outline in green is clear.
- Typography: consistent heavy display font for title and numbers; small-caps labels are tidy.
- Win keeps the board in place on both sizes.

## Proposed tickets (ordered by impact)
1. `new-tickets/target-card.md` — target preview is tiny (~13px cells) with a dead empty block in the card.
2. `new-tickets/win-panel-placement.md` — desktop win stats/Share float off to the right, unanchored; Share is undersized for the main post-win action.
3. `new-tickets/button-hierarchy.md` — all six buttons look identical; disabled state barely differs.
4. `new-tickets/help-demo-mismatch.md` — How-to-play demo uses flat, glyph-less tiles in other colours than the game.
5. `new-tickets/mobile-header-weight.md` — large day-nav buttons push the puzzle down on mobile.
6. `new-tickets/stats-duplication.md` — Stats dialog repeats on-page stats; needs a product decision.

Skipped as nitpicks: "?" button label, title size vs. label size, dialog corner radii.

## Verification
- `report.md` with verdict, screenshots and ticket list: this file.
- Screenshots of all five required states at both sizes: present in `runs/T-034/`.
- No source code changed (`git diff main --stat` shows only `runs/T-034/`).

## Not verified
- Dark mode / OS colour-scheme variants and in-between widths (900–1000px) were not reviewed.
- The help dialog demo was captured as a still; animation timing not judged.
