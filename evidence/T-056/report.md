# T-056 — Private browsing in Safari and Firefox

## What changed
- Added `e2e/no-storage.spec.ts`, which runs in every engine project (chromium, webkit, iphone, firefox).
- Two simulated failures via `page.addInitScript`: (1) reading `window.localStorage` throws a `SecurityError` (Safari private / blocked site data); (2) `Storage.prototype.setItem` throws `QuotaExceededError`.
- Each run starts as a first-time visitor and checks: page loads, help dialog shows and closes with focus on the board, the daily scramble wins, stats show, Share reports "Copied!", and no uncaught page errors.
- Each test first proves the failure is in force (a probe `setItem` throws in the page), so a no-op init script can't pass silently.
- No app code changed: `src/meta/help.ts` and `src/meta/stats.ts` already guard every storage access; no crash was found in any engine.

## Verification
- "e2e specs for both storage failures pass in Chromium, WebKit, iPhone and Firefox": `npm run e2e -- e2e/no-storage.spec.ts` → 8 passed (2 failures × 4 engines). Existing `e2e/help.spec.ts` also passes in all four (24/24 in the combined run).
- `npm run check` passes.

## Not verified / notes
- Real Safari/Firefox private windows were not driven by hand; behaviour is simulated as the ticket's guardrails specify.
- No visible UI change, so no before/after screenshots.
