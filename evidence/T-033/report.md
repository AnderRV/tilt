# T-033 report

## What changed
- `public/icon.svg`: hand-drawn 2×2 Tilt board favicon; PNG fallbacks (32, 180 apple-touch, 192, 512) rendered from it.
- `scripts/render-assets.mjs` + `scripts/og.html`: Playwright (existing devDep) renders all PNGs, including the 1200×630 `og.png` of a Tilt board. Rerun with `node scripts/render-assets.mjs`.
- `index.html` head: descriptive title, meta description, theme-color, SVG + PNG icons, apple-touch-icon, manifest link, Open Graph and Twitter `summary_large_image` tags. All URLs relative.
- `public/manifest.webmanifest`: name, colours, icons. No service worker (PWA/offline out of scope).
- `e2e/head.spec.ts`: new test.

## Verification
- Head tags + served files: `e2e/head.spec.ts` asserts every tag, that every referenced file (and every manifest icon) returns 200 from the built preview, that refs are relative, and that `og.png` is 1200×630. Full e2e suite: 46 passed.
- `runs/T-033/` contains `icon.svg`, `favicon-32.png`, `icon-512.png`, `og.png`.
- `npm run check` passes; JS budget unchanged (4.02 KB gz, no JS added).

## Not verified / notes
- No before/after page screenshots: the page body is unchanged, only the head/tab. The OG image is the visual proof.
- A relative `og:image` is ignored by several crawlers; it needs an absolute URL once a domain exists — filed as `new-tickets/absolute-og-url.md`.
