import { pieceCells } from './pieces.js';

// Empty cells are null; occupied cells contain the settled piece's type.
export function canPlace(board, piece) {
  return pieceCells(piece).every(([x, y]) =>
    y >= 0 && y < board.length && x >= 0 && x < board[y].length && !board[y][x]);
}

export function movePiece(board, piece, dx, dy = 0) {
  const candidate = { ...piece, x: piece.x + dx, y: piece.y + dy };
  return canPlace(board, candidate) ? candidate : piece;
}

// Rotate within the current bounding box, without wall kicks.
export function rotatePiece(board, piece) {
  const candidate = { ...piece, rotation: ((piece.rotation ?? 0) + 1) % 4 };
  return canPlace(board, candidate) ? candidate : piece;
}
