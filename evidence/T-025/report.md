# T-025 report

## What changed
- `e2e/reload.spec.ts`: after the extra ArrowUp on the restored solved board, the test now asserts `#moves` still equals the solved count and `#board` markup is unchanged; after the second reload it asserts `#moves` again.
- The test blurs the Share button before pressing ArrowUp, so the keypress actually reaches the board (since T-022, arrows on a focused button are ignored, which would make the assertion pass for the wrong reason).
- No app code changed.

## Verification
- Tilt count asserted after the extra ArrowUp: `npx playwright test e2e/reload.spec.ts` → 2 passed.
- `npm run check` passes (typecheck, lint, unit tests, build, budget).

## Review notes addressed in writing
- Screenshots: T-017 reused `before.png` from T-014 and took no mobile shots. This ticket has no visible change, so no screenshots were taken here either; nothing retroactive was captured for T-017.
- Known one-time effect: players who solved today before T-017 shipped have stored stats without `lastMoves`. It loads as null, so that day's solve is not restored on reload for them. From the next day on, it works normally. Accepted, no code change.

## Not verified
- Nothing outstanding.
