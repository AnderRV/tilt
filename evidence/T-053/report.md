# T-053 — Absolute share URLs and "tilts" copy

## What changed
- `index.html`: `og:image` and `twitter:image` now use a `%SITE_URL%og.png` placeholder, and there is a new `og:url` (`%SITE_URL%`). A small Vite plugin in `vite.config.ts` fills in the placeholder from `site-url.ts`.
- `site-url.ts`: `normalizeSiteUrl` turns `SITE_URL` into an absolute http(s) URL that ends in exactly one `/`. A malformed value fails the build. When `SITE_URL` is unset or blank, the placeholder becomes `./`, so local dev and tests keep today's relative URLs.
- `.github/workflows/pages.yml`: `actions/configure-pages` (`id: pages`) now runs before `npm run check`, and the check/build step gets `SITE_URL: ${{ steps.pages.outputs.base_url }}`.
- Copy: the meta description now says "as few **tilts** as you can". The screen-reader announcement for a tilt that moves nothing changed from "Nothing moves" to "Nothing slides". T-028 had set that wording, but the newer owner decision says no player-facing "moves". `e2e/noop.spec.ts` now checks for the new wording.
- `tsconfig.json`: added `allowImportingTsExtensions` (the project is `noEmit`) so `vite.config.ts` can import `./site-url.ts`. Without it, Vite warns about the native config loader.

## Verification
- **SITE_URL absolute / unset relative**: `tests/site-url.test.ts` runs a real `vite build` into a temp dir. With `SITE_URL=https://example.test/tilt/`, `og:url` is `https://example.test/tilt/`, and `og:image` and `twitter:image` are `https://example.test/tilt/og.png`. Without `SITE_URL`, they are `./` and `./og.png`, and no `%SITE_URL%` is left in the HTML. The test also covers normalisation: a missing or doubled trailing slash, and rejection of bad schemes.
- **No "moves"**: a new test in `e2e/head.spec.ts` checks that the meta, og and twitter descriptions, the title, the full `body.textContent` (dialogs and screen-reader text included, after a no-op tilt fills the live region) and every `aria-label` do not match `/\bmoves?\b/i`. `head.spec.ts` also checks that `og:url` stays relative and resolves.
- `npm run check`: passes (tsc, oxlint, 14 unit files, build, budget).
- `npm run e2e`: 240 passed across chromium, webkit, iphone, firefox and subpath.

## Not verified
- The real Pages run: I can't confirm what `configure-pages` actually returns for `base_url` without deploying. Its documented form is `https://<owner>.github.io/<repo>` without a trailing slash, and `normalizeSiteUrl` adds the slash either way.
- How Slack, LinkedIn, X and WhatsApp actually render the preview card. That can only be checked once the site is live.
- Screenshots skipped: nothing visible changed (head meta and screen-reader-only text only).
