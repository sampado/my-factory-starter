import { BOARD_WIDTH, render } from './display.js';
import { createBag, spawnPiece } from './pieces.js';

const { stdin, stdout } = process;

if (!stdin.isTTY || !stdout.isTTY) {
  console.error('Tetris needs an interactive terminal. Run npm start in a terminal.');
  process.exitCode = 1;
} else {
  const bag = createBag();
  const activePiece = spawnPiece(bag.next(), BOARD_WIDTH);
  const wasRaw = stdin.isRaw;
  let closed = false;

  function quit() {
    if (closed) return;
    closed = true;
    stdin.setRawMode(wasRaw);
    stdin.pause();
    stdout.write('\x1b[?25h\x1b[?1049l');
  }

  process.once('exit', quit);
  process.once('SIGINT', () => process.exit(0));
  process.once('SIGTERM', () => process.exit(0));
  stdin.setRawMode(true);
  stdin.resume();
  stdin.on('data', (data) => {
    if (data.includes(3)) process.exit(0);
  });

  stdout.write(`\x1b[?1049h\x1b[?25l\x1b[2J\x1b[H${render(activePiece)}`);
}
