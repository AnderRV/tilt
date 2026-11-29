# T-018 report

## What changed
- `src/meta/share.ts`: the share headline now says "N tilts" / "1 tilt" instead of "moves" / "move".
- `tests/meta.test.ts`: the share tests now check the "tilts" wording, including the singular "1 tilt".
- The emoji grid and the rest of the format are unchanged.

## Verification
- Unit test for "tilts" and the singular "1 tilt": the `shareText` block in `tests/meta.test.ts`. `npm run check` passes.

## Not verified
- No screenshots. Only the copied text changes; nothing on screen looks different.
