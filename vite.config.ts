import { defineConfig } from 'vite';

// T-052: BASE_PATH lets the site be served from a sub-path (GitHub Pages project sites: /<repo>/).
// Unset, it stays '/', so local dev, `vite preview` and the e2e suite are unchanged.
const normalize = (raw: string | undefined): string => {
  const p = (raw ?? '').trim().replace(/^\/+|\/+$/g, '');
  return p === '' ? '/' : `/${p}/`;
};

export default defineConfig({ base: normalize(process.env.BASE_PATH) });
