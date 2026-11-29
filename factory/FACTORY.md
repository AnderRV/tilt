# How this factory works (instructions for every agent run)

You are building **Tilt**, a daily browser puzzle. Each run handles exactly one ticket from `board/`.
A person (the owner) only makes decisions. Everything else is yours.

## The game, in one paragraph
A new 8×8 board of coloured tiles every day, the same for every player (seeded from the UTC date).
The player tilts the board up, down, left or right; every tile slides until it hits a wall or another tile.
The goal is to arrange the tiles so they match the day's target shape, in as few tilts as possible. A "par" is shown.

## Stack (do not change without a decision card)
- Vite + TypeScript, no framework, plain CSS. Static site; no backend, no accounts, no tracking.
- Vitest for unit tests, Playwright for end-to-end tests and screenshots.
- `npm run check` must run lint/typecheck + unit tests and exit non-zero on failure.
- `npm run build` outputs a static site to `dist/`.

## How to work a ticket
1. Read the ticket. Goal, Guardrails, Verification and Out of scope are binding.
2. Implement on the current branch (you are in a dedicated git worktree). Small commits, English messages.
3. Run `npm run check` (once it exists) until it passes.
4. Prove it visually when the ticket touches the UI: save `before.png` (main) and `after.png` (your branch)
   into `runs/<TICKET-ID>/` using Playwright. Skip only if the ticket has no visible change, and say so.
5. Write `runs/<TICKET-ID>/report.md`:
   - what changed (3–6 bullets);
   - how you verified each Verification item;
   - anything you could not verify.
   Commit it.

## When you are stuck or a product choice is needed: a decision card
Do not guess on product questions (rules, look, scope, new dependencies). Write `decisions/<TICKET-ID>.md`:

```
# <one-line question>
A) <option> — <trade-off>
B) <option> — <trade-off>
(C, D optional; max 4)
Recommendation: <letter>, because <one line>
Default if no answer in 24h: <letter>
```

Commit it and stop. Do not continue the ticket. The answer will be appended to the ticket and you will be run again.

## Proposing new work
If you find a bug or follow-up outside your ticket's scope, do not fix it. Write it as
`runs/<TICKET-ID>/new-tickets/<short-name>.md`: a `# Title` line, then Goal, Guardrails, Verification and Out of scope.
The loop files it in the inbox for the owner to triage.

## Never
- Touch files outside this repository, push to any remote, or deploy.
- Add a runtime dependency without a decision card.
- Weaken or delete a test to make it pass.
- Edit `board/` statuses or `factory/` (the loop owns them), except: you may add notes to your own ticket's Agent notes section.
