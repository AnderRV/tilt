# Tilt

A daily puzzle. Tilt the 8×8 board up, down, left or right; every tile slides until it hits a wall or another tile. Make the board match the target in as few tilts as possible. **Par** is the fewest tilts possible, computed exactly for every puzzle.

Everyone gets the same puzzle each day (UTC). Tilt #1 was 1 November 2026.

## Play locally

```bash
npm ci
npm run build
npx vite preview
```

Then open http://localhost:4173. Add `?date=2026-11-05` to play a past day, or `?today=2026-12-10` to pretend today is another date (test mode: a banner shows and nothing is saved).

## How it was built

Tilt was built by a small software factory: AI agents wrote all of the game's code, tests and fixes, and one person only made decisions.

- `factory/loop.mjs` is the loop: it picks the next ready ticket, has an agent build it in its own git worktree, runs the checks, has a second agent review the change, merges low-risk work by itself and waits for a person's approval on high-risk work, then builds and moves on.
- `factory/FACTORY.md` is the instructions every agent run gets.
- `factory/board/` holds every ticket (Goal, Guardrails, Verification, Out of scope); `status:` is its column.
- `factory/decisions/` holds the decision cards the agents raised and the answers they got.
- `evidence/` holds what each run left behind: each ticket's report and before/after screenshots, the run log (`log.md`), the cost of every agent run (`costs.jsonl`) and every board move (`timeline.jsonl`). The raw agent transcripts are not published.

The loop runs locally with the `claude` CLI. Agents run with no MCP servers, connectors or user plugins: only the built-in tools.

## Checks

```bash
npm run check   # lint, typecheck, unit tests, build, size budget
npm run e2e     # browser tests in Chromium, Safari (desktop + iPhone) and Firefox, plus accessibility and performance
```

## Deploy to GitHub Pages

`.github/workflows/pages.yml` builds, checks and deploys the game on every push to `main`. It sets the base path to the repository name, so the site works at `https://<user>.github.io/<repo>/`.

One-time setup in GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

To try the Pages build locally: `BASE_PATH=/tilt/ npm run build`.

## License

MIT, see `LICENSE`.
