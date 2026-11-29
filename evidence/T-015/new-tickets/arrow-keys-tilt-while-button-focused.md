# Arrow keys tilt the board while a button has focus

## Goal
The keydown handler is global, so arrow keys tilt the board even while a day or undo button has focus. This makes it easy to tilt and then press Enter on a button by accident. Decide whether arrow keys should be ignored or keep tilting while a button has focus.

## Guardrails
- Keyboard players must still be able to tilt without clicking the board first.
- Product choice → decision card.

## Verification
- e2e: focus "Previous day", press an arrow key → the result matches the decision.

## Out of scope
- Changing the key bindings.
