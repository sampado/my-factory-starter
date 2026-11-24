import { emitKeypressEvents } from 'node:readline';
import { BOARD_WIDTH, BOARD_HEIGHT, render } from './display.js';
import { applyAction, createGame, gravityDelay } from './gameplay.js';

const { stdin, stdout } = process;

if (!stdin.isTTY || !stdout.isTTY) {
  console.error('Tetris needs an interactive terminal. Run npm start in a terminal.');
  process.exitCode = 1;
} else {
  const state = createGame(BOARD_WIDTH, BOARD_HEIGHT);
  const draw = () => stdout.write(`\x1b[H${render(state.activePiece, state.board, state.stats, state.bag.peek(), state.paused, state.gameOver)}`);
  const wasRaw = stdin.isRaw;
  let closed = false;
  let gravity;
  function scheduleGravity() {
    clearTimeout(gravity);
    if (closed || state.paused || state.gameOver) return;
    gravity = setTimeout(() => {
      applyAction(state, 'tick');
      draw();
      scheduleGravity();
    }, gravityDelay(state.stats.lines));
  }
  scheduleGravity();

  function quit() {
    if (closed) return;
    closed = true;
    clearTimeout(gravity);
    stdin.setRawMode(wasRaw);
    stdin.pause();
    stdout.write('\x1b[?25h\x1b[?1049l');
  }

  process.once('exit', quit);
  process.once('SIGINT', () => process.exit(0));
  process.once('SIGTERM', () => process.exit(0));
  stdin.setRawMode(true);
  stdin.resume();
  emitKeypressEvents(stdin);
  stdin.on('keypress', (_text, key) => {
    if (key.ctrl && key.name === 'c') process.exit(0);
    if (!['r', 'p', 'space', 'down', 'left', 'right', 'up'].includes(key.name)) return;
    const previousDelay = gravityDelay(state.stats.lines);
    applyAction(state, key.name);
    if (['p', 'r'].includes(key.name) || state.gameOver || gravityDelay(state.stats.lines) !== previousDelay) scheduleGravity();
    draw();
  });

  stdout.write('\x1b[?1049h\x1b[?25l\x1b[2J');
  draw();
}
