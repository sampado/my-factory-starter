import { fall, hardDrop, GRAVITY_MS } from './gravity.js';
import { movePiece, rotatePiece } from './movement.js';

export function levelForLines(lines) {
  return 1 + Math.floor(lines / 10);
}

export function gravityDelay(lines) {
  return Math.max(100, Math.round(GRAVITY_MS * 0.8 ** (levelForLines(lines) - 1)));
}

// All gameplay input, including timer ticks, passes through the pause guard.
export function applyAction(state, action) {
  if (action === 'p') {
    state.paused = !state.paused;
    return;
  }
  if (state.paused || !state.activePiece) return;
  const { board, activePiece: piece, bag, stats } = state;
  if (action === 'tick' || action === 'down') state.activePiece = fall(board, piece, bag, stats);
  else if (action === 'space') state.activePiece = hardDrop(board, piece, bag, stats);
  else if (action === 'left') state.activePiece = movePiece(board, piece, -1);
  else if (action === 'right') state.activePiece = movePiece(board, piece, 1);
  else if (action === 'up') state.activePiece = rotatePiece(board, piece);
}
