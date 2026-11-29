# T-052 — Ready to deploy on GitHub Pages

## What changed
- `vite.config.ts` (new): `base` comes from `BASE_PATH`, normalised to `/x/`; unset or empty → `/`. Dev, `vite preview` and the existing suite are unchanged.
- No app code had to change: `index.html` already used relative refs (`./icon.svg`, `./manifest.webmanifest`, `./og.png`…), the manifest uses relative `src`/`start_url: "."`, and day navigation edits `new URL(location.href)` query params, so it keeps the path. The only root-absolute path was Vite's `/assets/…`, which `base` fixes.
- `.github/workflows/pages.yml` (new): on push to `main` (plus manual `workflow_dispatch`), `npm ci` → `npm run check` with `BASE_PATH=/${{ github.event.repository.name }}/` → `upload-pages-artifact` (`dist`) → `deploy-pages`. Official actions only, pinned to majors (`checkout@v4`, `setup-node@v4`, `configure-pages@v5`, `upload-pages-artifact@v3`, `deploy-pages@v4`). Permissions: `contents: read`, `pages: write`, `id-token: write`. Node 22.
- `e2e/subpath.spec.ts` (new) + `playwright.config.ts`: a second web server builds with `BASE_PATH=/tilt/` into `dist-subpath/` (separate outDir so it doesn't race the main `dist/` build) and serves it under `/tilt/` on `E2E_PORT+1`. A new `subpath` project (Desktop Chrome) runs only that spec; the four browser projects ignore it.
- `.gitignore`: `dist-subpath/`.

## Verification
- **Sub-path e2e** (`subpath` project, 3 tests, all pass):
  - loads `/tilt/` with zero responses ≥400 and zero failed requests (network listener over the whole session), every script/stylesheet path starts with `/tilt/assets/`, and a full puzzle (1 Nov scramble) is played to "Solved in N tilts!";
  - Previous day → `#4 · practice` with URL `/tilt/?date=2026-11-04`, Next day back to `/tilt/` without `date`; direct `/tilt/?date=2026-11-02` (and reload) shows #2; `/tilt/?today=2026-11-03` shows the test banner and #3; no 404s;
  - both icons, apple-touch-icon, manifest, og:image and twitter:image resolve under `/tilt/` and return 200; every manifest icon resolves under `/tilt/` with 200; manifest `start_url` resolves to `/tilt/`.
- **Existing suite**: `npx playwright test` → 236 passed (chromium, webkit, iphone, firefox + subpath). Log: `runs/T-052/e2e.txt`.
- **`npm run check`**: passes (typecheck, lint, unit tests, build, JS budget 4.12 KB).
- **Screenshots**: skipped — no visible change.

## The workflow
```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: false
jobs:
  build:
    runs-on: ubuntu-latest
    env:
      BASE_PATH: /${{ github.event.repository.name }}/
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run check
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

## One manual step for the owner
After pushing to GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Without this, `deploy-pages` fails on the first run. Then re-run the workflow (Actions tab → "Deploy to GitHub Pages" → Run workflow) or push again. The site appears at `https://<user>.github.io/<repo>/`.

## Not verified
- The workflow itself has not run (nothing pushed, per ticket). Its YAML was not executed by any local runner.
- The CI runs only `npm run check`, not the Playwright suite (ticket asks for `check`; adding e2e to CI would need browser installs — possible follow-up).
- If the repo is named `<user>.github.io` (a user site served at `/`), `BASE_PATH` would wrongly be `/<user>.github.io/`. Out of scope for a project site; noted.
