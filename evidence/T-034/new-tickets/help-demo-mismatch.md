# How-to-play demo tiles don't look like the game

## Goal
The demo in How to play shows flat orange/teal/light-orange squares with no glyphs on a light strip (`runs/T-034/mobile-5-help.png`, `runs/T-034/desktop-5-help.png`), while the game uses a dark board, bevelled tiles, shape glyphs and a different palette. A new player cannot map the demo to the board. Render the demo with the same tile styling, colours, glyphs and dark board background as the game.

## Guardrails
- Keep the prefers-reduced-motion behaviour; `e2e/help.spec.ts` stays green.

## Verification
- Before/after help screenshots desktop + mobile in `runs/<ID>/`.
- E2E: demo tiles use the same tile class as board tiles.

## Out of scope
- Rewriting the help copy.
