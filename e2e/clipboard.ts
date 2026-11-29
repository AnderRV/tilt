import type { BrowserContext } from '@playwright/test';

// T-051: only Chromium lets a test grant clipboard permissions and read the clipboard back.
// Other browsers still write on the user's click; there the tests assert the visible
// "Copied!" confirmation, which the app shows only after writeText succeeds.
export function canReadClipboard(browserName: string): boolean {
  return browserName === 'chromium';
}

export async function grantClipboard(context: BrowserContext, browserName: string): Promise<void> {
  if (canReadClipboard(browserName)) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
}
