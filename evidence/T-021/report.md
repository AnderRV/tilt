# T-021 report — follow-ups from the T-019 review

## What changed
- `playwright.config.ts`: the e2e port now comes from `E2E_PORT` (default 4173). The reviewer could not run e2e because another worktree was using 4173, and the same thing happened in this run: another worktree's `vite preview` was listening on 4173. `E2E_PORT=4391 npx playwright test` now runs alongside it.
- No product code changed, so there are no screenshots (nothing visible changed).

## Review items
- **The reviewer did not re-run e2e:** I re-ran the full suite on port 4391 and all 22 tests passed, including `e2e/win-layout.spec.ts` (T-019's spec, at 1280×800 and 375×812). `npm run check` passes.
- **The spec asserts what the ticket asks for:** the review already confirmed this. Nothing to do.
- **Screenshot naming and the missing before.png:** this only affects the docs of a run that is already merged, so I left T-019's files as they are. Whether size suffixes like `after-desktop.png` are allowed is a FACTORY.md question for the owner.
- **Share button below the fold:** this was filed and shipped as T-020, which is live. Nothing to do.

## Not verified
- Nothing.
