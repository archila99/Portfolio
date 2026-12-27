# Snake

An Easter egg linked from the footer. Its script loads only on `/game`.

- `snakeLogic.ts`: the original pure rules, unchanged.
- `snakeGame.ts`: connects the rules to the page.
- `snake.css`: uses the site's design tokens, so it follows both themes.

## Controls

Arrow keys, swiping on the board, or the on-screen buttons. Space pauses and resumes. The game also pauses when its tab is hidden, and never starts by itself.

## Resolved defects

- Space now starts the game when the Play button is focused.
- Arrow keys no longer scroll the page during play.
- Play, Pause and Resume are one button, so keyboard focus is kept.
- Score, pause and game over are announced to screen readers.
- Text contrast passes the automated check after game over as well.
- Filling the board ends the game. The old version would have frozen.

## Known limit

A screen reader announces the score and state but not the position of the snake and food, so the game itself is not playable without sight.
