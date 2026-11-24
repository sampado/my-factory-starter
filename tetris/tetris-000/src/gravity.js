import { clearRows, scoreForLines } from './lines.js';
import { canPlace, movePiece } from './movement.js';
import { pieceCells, spawnPiece } from './pieces.js';

export const GRAVITY_MS = 1000;

// Land and lock immediately, using the same clearing and spawning rules as gravity.
export function hardDrop(board, piece, bag, stats) {
  if (!piece) return null;
  let landing = piece;
  while (true) {
    const next = movePiece(board, landing, 0, 1);
    if (next === landing) return fall(board, landing, bag, stats);
    landing = next;
  }
}

// Both a gravity tick and soft drop advance one row, locking if blocked.
// A blocked spawn leaves no active piece, so settled cells are never overwritten.
export function fall(board, piece, bag, stats = { score: 0, lines: 0 }) {
  if (!piece) return null;
  const next = movePiece(board, piece, 0, 1);
  if (next !== piece) return next;

  for (const [x, y] of pieceCells(piece)) board[y][x] = piece.type;
  const cleared = clearRows(board);
  stats.lines += cleared;
  stats.score += scoreForLines(cleared);
  const spawned = spawnPiece(bag.next(), board[0].length);
  return canPlace(board, spawned) ? spawned : null;
}
