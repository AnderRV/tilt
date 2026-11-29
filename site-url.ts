// T-053: social crawlers need absolute og:image / twitter:image / og:url.
// SITE_URL (e.g. https://anderrv.github.io/tilt/) makes them absolute at build time.
// Unset (local dev, tests), they stay relative, as before.

/** Normalises SITE_URL to an absolute http(s) URL ending in '/', or '' when unset/blank. */
export function normalizeSiteUrl(raw: string | undefined): string {
  const s = (raw ?? '').trim();
  if (s === '') return '';
  const url = new URL(s); // throws on a malformed value, so a bad deploy fails loudly
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error(`SITE_URL must be http(s): ${s}`);
  return `${url.href.replace(/\/+$/, '')}/`;
}

/** Replaces the %SITE_URL% placeholder in index.html with the site URL, or './' when unset. */
export function applySiteUrl(html: string, siteUrl: string): string {
  return html.replaceAll('%SITE_URL%', siteUrl === '' ? './' : siteUrl);
}
