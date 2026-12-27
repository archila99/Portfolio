# Snake

An Easter egg linked from the footer. `snakeLogic.ts` holds the pure rules and is unchanged from the React version apart from formatting. `snakeGame.ts` connects them to the page.

## Known defects

Carried over deliberately, for a later stage:

- Space does not activate the focused Play button, because the page-wide shortcut cancels it. Enter works.
- Arrow keys also scroll the page.
- Keyboard focus is lost when the pressed button is replaced (Play to Pause and Restart).
- Score, pause and game over are not announced to screen readers, and the board has no text alternative.
- Contrast is below 4.5:1 for the Restart button after game over (2.97:1) and the game over message (4.35:1). Automated checks cover only the opening screen.
- There is no way to win: filling the whole board would hang while looking for a free cell.

The old hint offered swiping, which never existed. It now mentions the arrow buttons.
