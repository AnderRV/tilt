# Flaky e2e: help dialog "closing it is remembered"

## Goal
`e2e/help.spec.ts` "first visit shows How to play; closing it is remembered; '?' reopens it" failed once with a `toBeHidden()` timeout during a full parallel `playwright test` run (T-037). It passes alone and on reruns. Find the race and make the test (or the dialog close) deterministic.

## Guardrails
- Do not weaken the assertions or add blind sleeps.

## Verification
- `npx playwright test --repeat-each 10` is green for the whole suite.

## Out of scope
- Changing how the help dialog looks or behaves.
