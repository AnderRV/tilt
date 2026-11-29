# T-001 report

## What changed
- Vite + TypeScript (strict) scaffold; `index.html` with a single `<h1>Tilt</h1>`, `src/main.ts` stub.
- `npm run check` = `tsc --noEmit && vitest run`; one trivial Vitest test in `tests/smoke.test.ts`.
- `npm run build` = typecheck + `vite build` → `dist/`.
- `npm run e2e` = Playwright; builds, serves via `vite preview` on :4173, asserts heading "Tilt". Set `SCREENSHOT=<path>` to save a screenshot.
- Dev deps only: vite, typescript, vitest, @playwright/test, @types/node. No runtime deps.

## Verification
- `npm run check`: tsc clean, 1 test passed.
- `npm run build`: `dist/index.html` produced.
- `npm run e2e`: 1 passed (chromium).
- `runs/T-001/after.png`: captured with `SCREENSHOT=runs/T-001/after.png npm run e2e`. No before.png (nothing existed on main).

## Not verified
- No linter (ESLint) added; "lint/typecheck" is covered by `tsc` strict + noUnused checks. Adding ESLint would be a follow-up ticket.
