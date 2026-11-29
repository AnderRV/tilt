import { defineConfig } from 'vite';
import { applySiteUrl, normalizeSiteUrl } from './site-url.ts';

// T-052: BASE_PATH lets the site be served from a sub-path (GitHub Pages project sites: /<repo>/).
// Unset, it stays '/', so local dev, `vite preview` and the e2e suite are unchanged.
const normalize = (raw: string | undefined): string => {
  const p = (raw ?? '').trim().replace(/^\/+|\/+$/g, '');
  return p === '' ? '/' : `/${p}/`;
};

export default defineConfig(() => {
  // T-053: SITE_URL makes the share tags absolute; unset, they stay relative.
  const siteUrl = normalizeSiteUrl(process.env.SITE_URL);
  return {
    base: normalize(process.env.BASE_PATH),
    plugins: [{ name: 'tilt-site-url', transformIndexHtml: (html: string) => applySiteUrl(html, siteUrl) }],
  };
});
