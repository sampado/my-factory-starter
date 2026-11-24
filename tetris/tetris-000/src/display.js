import { pieceCells } from './pieces.js';

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export function render(activePiece = null, board = null) {
  const border = `+${'-'.repeat(BOARD_WIDTH * 2)}+`;
  const cells = Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill('  '));
  if (board) {
    board.forEach((row, y) => row.forEach((cell, x) => {
      if (cell) cells[y][x] = '[]';
    }));
  }
  if (activePiece) {
    for (const [x, y] of pieceCells(activePiece)) {
      if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) cells[y][x] = '[]';
    }
  }
  return [
    'Tetris  Score: 0',
    border,
    ...cells.map((row) => `|${row.join('')}|`),
    border,
    '←→ ↑turn ↓drop ^C:quit',
  ].join('\n');
}
