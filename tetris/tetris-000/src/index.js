import { emitKeypressEvents } from 'node:readline';
import { BOARD_WIDTH, BOARD_HEIGHT, render } from './display.js';
import { movePiece, rotatePiece } from './movement.js';
import { createBag, spawnPiece } from './pieces.js';
import { fall, hardDrop, GRAVITY_MS } from './gravity.js';

const { stdin, stdout } = process;

if (!stdin.isTTY || !stdout.isTTY) {
  console.error('Tetris needs an interactive terminal. Run npm start in a terminal.');
  process.exitCode = 1;
} else {
  const bag = createBag();
  let activePiece = spawnPiece(bag.next(), BOARD_WIDTH);
  const board = Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null));
  const stats = { score: 0, lines: 0 };
  const draw = () => stdout.write(`\x1b[H${render(activePiece, board, stats, bag.peek())}`);
  const wasRaw = stdin.isRaw;
  let closed = false;
  const gravity = setInterval(() => {
    activePiece = fall(board, activePiece, bag, stats);
    draw();
  }, GRAVITY_MS);

  function quit() {
    if (closed) return;
    closed = true;
    clearInterval(gravity);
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
    if (!activePiece) return;
    if (key.name === 'space') activePiece = hardDrop(board, activePiece, bag, stats);
    else if (key.name === 'down') activePiece = fall(board, activePiece, bag, stats);
    else if (key.name === 'left') activePiece = movePiece(board, activePiece, -1);
    else if (key.name === 'right') activePiece = movePiece(board, activePiece, 1);
    else if (key.name === 'up') activePiece = rotatePiece(board, activePiece);
    else return;
    draw();
  });

  stdout.write('\x1b[?1049h\x1b[?25l\x1b[2J');
  draw();
}
