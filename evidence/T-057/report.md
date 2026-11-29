# T-057 — Browser tests gate every deploy

## What changed
- `.github/workflows/pages.yml`: new `e2e` job runs the full Playwright suite (chromium, webkit, iphone, firefox + subpath projects; 256 tests) on every push to main and on manual dispatch.
- Browsers installed with `npx playwright install --with-deps chromium webkit firefox`; `~/.cache/ms-playwright` cached via `actions/cache@v4`, keyed on OS + `package-lock.json` (so it refreshes when the Playwright version changes).
- `deploy` now `needs: [build, e2e]`: a failing test or build blocks the deploy. `e2e` runs in parallel with `build`, not before it.
- On failure, `playwright-report/` (HTML) and `test-results/` are uploaded as the `playwright-report` artifact (14-day retention).
- `e2e` job has `permissions: contents: read` only (no Pages / OIDC token); 30-minute timeout. Actions used: `actions/checkout@v4`, `setup-node@v4`, `cache@v4`, `upload-artifact@v4` — all official, major-pinned.
- `e2e` is its own job on purpose: `build` sets `BASE_PATH=/<repo>/` at job level, which would leak into Playwright's root-served `npm run build` web server and break every non-subpath test.

## Verification
- **Workflow valid — YAML parsed, plus dry review.** `actionlint`, Ruby and Python were all refused by the agent sandbox again in this run. Instead I parsed the file with the `yaml` library (eemeli/yaml) that is already bundled in `node_modules/playwright-core/lib/utilsBundle.js`. That is an existing dev dependency, so nothing new was added. Command: `yaml.parseDocument(src, { prettyErrors: true, uniqueKeys: true })`, then `toJS()` and a check that every `needs` entry names an existing job. Real output:
  ```
  errors: 0 warnings: 0
  on: {"push":{"branches":["main"]},"workflow_dispatch":null}
  permissions: {"contents":"read","pages":"write","id-token":"write"}
  job e2e: needs=undefined runs-on=ubuntu-latest perms={"contents":"read"} timeout=30
     -  actions/checkout@v4
     -  actions/setup-node@v4
     -   run="npm ci"
     -  actions/cache@v4
     -   run="npx playwright install --with-deps chromium webkit firefox"
     -   run="npx playwright test --reporter=list,html"
     -  actions/upload-artifact@v4 if=failure()
  job build: needs=undefined runs-on=ubuntu-latest perms=undefined timeout=undefined
     -  actions/checkout@v4
     -  actions/setup-node@v4
     -   run="npm ci"
     -  actions/configure-pages@v5
     -   run="npm run check"
     -  actions/upload-pages-artifact@v3
  job deploy: needs=["build","e2e"] runs-on=ubuntu-latest perms=undefined timeout=undefined
     -  actions/deploy-pages@v4
  ```
  (No "BAD needs" lines, so every `needs` target exists.) The dry review confirms the guardrails against this parsed structure. `deploy` needs both `e2e` and `build`. The upload step runs only `if: failure()`. `e2e` narrows permissions to `contents: read`. Every action is official and pinned to a major version. A YAML parse does not check GitHub Actions semantics (expression syntax, action inputs) the way actionlint does. Those parts were reviewed by hand only.
- **`npm run check`**: passes (typecheck, oxlint, vitest, build, JS budget 4.12 KB / 50 KB).
- **`npm run e2e`**: 256 passed (48.2 s, default workers, Apple Silicon).
- No visible UI change, so no before/after screenshots.

## Expected extra CI time
`e2e` runs in parallel with `build` (~1 min), so the deploy waits on whichever is slower — the e2e job:
- `npm ci` ~20–30 s.
- `playwright install --with-deps`: ~1–1.5 min on a cold cache (three browsers + apt packages); ~40–60 s with a warm cache (apt deps still install each run).
- Test run, **measured**: `CI=1 npx playwright test --workers=2` (the worker count Playwright picks on a 4-vCPU ubuntu-latest runner) gives `256 passed (1.1m)` locally. The throttled perf test scored 100 (`fcp 412 ms, tbt 1 ms`). This is a lower bound, because the local machine is an Apple Silicon Mac. GitHub's Linux runners are slower per core, and Firefox and WebKit on Linux are slower too. Assuming a 2–3× slowdown (an assumption, not measured), the test step takes about 2.5–3.5 min.
- **Total: about 3.5–5.5 min per deploy, vs ~1 min today (+2.5–4.5 min).** The 30-minute job timeout leaves a wide margin. The first real Actions run will give the true number. Its "Run e2e tests" step time is the figure to compare with this one.

## Could not verify
- actionlint itself (refused by the sandbox). A YAML parse ran instead, which the ticket allows. Actions-specific semantics were checked by hand only.
- Actual run on GitHub Actions (no push allowed). The cache-hit behaviour and the runner slowdown factor are estimates. The 2-worker test time is measured locally.
- `e2e/perf.spec.ts` asserts a mobile perf score ≥ 95 under CDP throttling; it passes locally (score 100) but shared CI runners are slower and it may flake. If it does, that's a follow-up ticket (e.g. a CI-specific threshold) — not changed here.
