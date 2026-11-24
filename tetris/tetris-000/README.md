# Terminal Tetris

A dependency-free terminal game for Node.js 18 or newer.

## Run

From this directory:

```sh
npm install
npm start
```

There are no external dependencies. Use an interactive terminal with ANSI escape
sequence support, at least **40 columns by 24 rows**, and a font that displays
arrow keys. The complete game occupies 24 rows, including controls and game-over
messages. Redirected input/output is not supported. If the terminal is too small,
play freezes until you enlarge it. Exiting restores the cursor and terminal mode.

## Controls

| Key | Action |
| --- | --- |
| Left / Right | Move one cell |
| Up | Rotate clockwise (blocked rotations are ignored) |
| Down | Soft drop one row; lock if blocked |
| Space | Hard drop and lock immediately |
| P | Pause / resume |
| R | Start a new game, including after game over |
| Q or Ctrl+C | Quit |

Pieces fall automatically and lock when they can no longer descend. Fill a
horizontal row to clear it. The sidebar shows cleared lines, level, and the next
piece. Each shuffled bag contains all seven tetrominoes. If the next piece cannot
spawn, the game ends; press R to restart.

## Scoring and levels

| Rows cleared together | Points |
| --- | ---: |
| 1 | 100 |
| 2 | 300 |
| 3 | 500 |
| 4 | 800 |

Drops do not award points. Scores are not multiplied by level. Start at level 1;
every 10 cleared lines advances a level. Gravity starts at one second per row,
gets 20% faster each level (rounded to milliseconds), and stops accelerating at
100 milliseconds per row.

## Tests

```sh
npm test
```

Tests cover pieces, collisions, falling, row clears, scoring, hard drops, levels,
pause, game over, restart, display dimensions, and terminal cleanup.
