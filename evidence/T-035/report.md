# T-035 report — centre the board at 900–1039px (decision D)

## What changed
- `src/style.css`: new 900–1039px band reserves the win panel's 264px on both sides of the board and shrinks it to `min(480px, 100% − 528px)`, so the board is centred.
- Short windows (≤960px tall) in that band also keep the existing T-023 height cap.
- `e2e/desktop-center.spec.ts`: the centring/above-the-fold test now also runs at 900×800, 960×800 and 1039×1000.

## Verification
- Centred in the band: the new desktop-center cases pass (board midpoint is within 4px of the viewport centre and the h1 centre).
- Board doesn't move on win, Share visible: the existing `win-layout.spec.ts` cases at 900×800 and 1000×800 pass unchanged.
- Full e2e suite: 58/58 pass. `npm run check` passes.
- Visual: `before.png` (main, 960×800) shows the board off-centre to the left; `after.png` shows it centred and about 400px wide.

## Not verified
- Exact board size at every width in the band. It is about 337px at 900px wide and reaches the full 480px from 1040px up.
