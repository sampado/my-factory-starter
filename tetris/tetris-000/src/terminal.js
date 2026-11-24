import { emitKeypressEvents } from 'node:readline';
import { BOARD_WIDTH, BOARD_HEIGHT, render } from './display.js';
import { applyAction, createGame, gravityDelay } from './gameplay.js';

export const MIN_COLUMNS = 40;
export const MIN_ROWS = 24;

export function startTerminal(input = process.stdin, output = process.stdout, host = process) {
  if (!input.isTTY || !output.isTTY) {
    host.stderr.write('Tetris needs an interactive terminal. Run npm start in a terminal.\n');
    host.exitCode = 1;
    return;
  }
  const state = createGame(BOARD_WIDTH, BOARD_HEIGHT);
  const wasRaw = Boolean(input.isRaw);
  let closed = false;
  let gravity;
  const fits = () => output.columns >= MIN_COLUMNS && output.rows >= MIN_ROWS;
  function draw() {
    const text = fits()
      ? render(state.activePiece, state.board, state.stats, state.bag.peek(), state.paused, state.gameOver)
      : `Resize to ${MIN_COLUMNS}x${MIN_ROWS} to play. Q:quit`;
    // No trailing newline: the last of the 24 rows must not scroll.
    output.write('\x1b[H' + text.split('\n').slice(0, output.rows).map(line =>
      line.slice(0, Math.max(0, output.columns - 1)) + '\x1b[K'
    ).join('\r\n') + '\x1b[J');
  }
  function scheduleGravity() {
    clearTimeout(gravity);
    if (closed || !fits() || state.paused || state.gameOver) return;
    gravity = setTimeout(() => {
      applyAction(state, 'tick');
      draw();
      scheduleGravity();
    }, gravityDelay(state.stats.lines));
  }
  function quit() {
    if (closed) return;
    closed = true;
    clearTimeout(gravity);
    input.removeListener('keypress', onKey);
    output.removeListener('resize', onResize);
    host.removeListener('exit', quit);
    host.removeListener('SIGINT', exit);
    host.removeListener('SIGTERM', exit);
    try {
      input.setRawMode(wasRaw);
    } finally {
      input.pause();
      output.write('\x1b[?25h\x1b[?1049l');
    }
  }
  function exit() {
    quit();
    host.exit(0);
  }
  function onResize() {
    output.write('\x1b[2J');
    draw();
    scheduleGravity();
  }
  function onKey(_text, key = {}) {
    if (key.name === 'q' || (key.ctrl && key.name === 'c')) return exit();
    if (!fits() || !['r', 'p', 'space', 'down', 'left', 'right', 'up'].includes(key.name)) return;
    const previousDelay = gravityDelay(state.stats.lines);
    applyAction(state, key.name);
    if (['p', 'r'].includes(key.name) || state.gameOver || gravityDelay(state.stats.lines) !== previousDelay) scheduleGravity();
    draw();
  }
  host.once('exit', quit);
  host.once('SIGINT', exit);
  host.once('SIGTERM', exit);
  input.setRawMode(true);
  emitKeypressEvents(input);
  input.on('keypress', onKey);
  output.on('resize', onResize);
  input.resume();
  output.write('\x1b[?1049h\x1b[?25l\x1b[2J');
  draw();
  scheduleGravity();
  return { state, quit };
}
