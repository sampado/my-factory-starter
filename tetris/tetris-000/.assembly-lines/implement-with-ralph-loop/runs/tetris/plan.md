# Terminal Tetris implementation plan

- [x] Set up a Node.js project with `npm start` that displays an empty 10-by-20 Tetris board, borders, score, and a controls line within 24 terminal rows, and exits cleanly with Ctrl+C.
- [x] Add the seven tetromino shapes, randomized seven-piece bags, and a visible active piece that spawns at the top of the board; add automated tests for shape and bag behavior.
- [x] Add left/right keyboard movement and clockwise rotation with collision checks against the board edges and settled blocks; show the controls and test legal and blocked moves.
- [x] Add timed gravity, soft drop, piece locking, and automatic spawning of the next piece so that a continuous game can be played; test falling and locking behavior.
- [ ] Add completed-row clearing, score updates, and a cleared-line counter displayed alongside the board without exceeding 24 rows; test single and simultaneous row clears.
- [ ] Add hard drop and a next-piece preview within the existing display height; document the keys in the controls and test hard-drop placement.
- [ ] Add levels that increase gravity speed as lines are cleared, display the current level, and add pause/resume that freezes gameplay; test progression and paused state behavior.
- [ ] Add game-over detection when pieces cannot spawn, an in-place game-over message, and a restart key that resets the game; test loss and restart behavior.
- [ ] Harden terminal handling with clean quit and terminal restoration, graceful non-interactive or undersized-terminal handling, and resize support; verify the entire display including game-over messages stays within 24 terminal rows.
- [ ] Document installation, `npm start`, controls, scoring, and terminal requirements, and run automated tests plus an interactive smoke test covering movement, rotation, drops, row clears, pause, game over, restart, and exit.
