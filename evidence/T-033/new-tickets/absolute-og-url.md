# Absolute og:image URL once a domain exists

## Goal
Most link-preview crawlers (Facebook, Slack, X) require an absolute `og:image` / `twitter:image` URL. T-033 uses `./og.png` because no domain exists yet. Once one is chosen, inject the absolute URL at build time (e.g. a `SITE_URL` env var read in `vite.config`) and add `og:url` / canonical.

## Guardrails
- Still no hard-coded domain in source; configured via env at build.
- Relative fallback when the variable is unset.

## Verification
- e2e: with `SITE_URL` set, built `og:image` starts with it; unset, it stays relative.

## Out of scope
- Choosing the domain or deploying.
