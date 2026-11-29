import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { build } from 'vite';
import { applySiteUrl, normalizeSiteUrl } from '../site-url';

describe('normalizeSiteUrl', () => {
  it('is empty when unset or blank', () => {
    expect(normalizeSiteUrl(undefined)).toBe('');
    expect(normalizeSiteUrl('  ')).toBe('');
  });
  it('adds a trailing slash', () => {
    expect(normalizeSiteUrl('https://example.test/tilt')).toBe('https://example.test/tilt/');
    expect(normalizeSiteUrl('https://example.test/tilt/')).toBe('https://example.test/tilt/');
    expect(normalizeSiteUrl('https://example.test/tilt//')).toBe('https://example.test/tilt/');
    expect(normalizeSiteUrl('https://example.test')).toBe('https://example.test/');
  });
  it('rejects non-http(s) and malformed values', () => {
    expect(() => normalizeSiteUrl('ftp://example.test/')).toThrow();
    expect(() => normalizeSiteUrl('not a url')).toThrow();
  });
  it('applySiteUrl falls back to ./', () => {
    expect(applySiteUrl('a %SITE_URL%og.png b %SITE_URL%', '')).toBe('a ./og.png b ./');
  });
});

/** Builds the real site into a temp dir with the given SITE_URL and returns the share tags. */
async function builtHead(siteUrl: string | undefined): Promise<Record<string, string>> {
  const out = mkdtempSync(join(tmpdir(), 'tilt-site-url-'));
  dirs.push(out);
  const prev = process.env.SITE_URL;
  if (siteUrl === undefined) delete process.env.SITE_URL;
  else process.env.SITE_URL = siteUrl;
  try {
    await build({ logLevel: 'silent', build: { outDir: out, emptyOutDir: true } });
  } finally {
    if (prev === undefined) delete process.env.SITE_URL;
    else process.env.SITE_URL = prev;
  }
  const html = readFileSync(join(out, 'index.html'), 'utf8');
  expect(html).not.toContain('%SITE_URL%');
  const tag = (attr: string, name: string): string => {
    const m = html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`));
    expect(m, name).not.toBeNull();
    return m![1];
  };
  return {
    ogImage: tag('property', 'og:image'),
    ogUrl: tag('property', 'og:url'),
    twitterImage: tag('name', 'twitter:image'),
    description: tag('name', 'description'),
  };
}

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe('built head (T-053)', () => {
  it('uses absolute share URLs under SITE_URL', async () => {
    const h = await builtHead('https://example.test/tilt/');
    expect(h.ogUrl).toBe('https://example.test/tilt/');
    expect(h.ogImage).toBe('https://example.test/tilt/og.png');
    expect(h.twitterImage).toBe('https://example.test/tilt/og.png');
  }, 60_000);

  it('keeps relative share URLs without SITE_URL', async () => {
    const h = await builtHead(undefined);
    expect(h.ogUrl).toBe('./');
    expect(h.ogImage).toBe('./og.png');
    expect(h.twitterImage).toBe('./og.png');
    expect(h.description).not.toMatch(/\bmoves?\b/i);
  }, 60_000);
});
