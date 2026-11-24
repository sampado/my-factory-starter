import { pieceCells, SHAPES } from './pieces.js';
import { levelForLines } from './gameplay.js';

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export function render(activePiece = null, board = null, stats = { score: 0, lines: 0 }, nextType = null, paused = false, gameOver = false) {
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
  const sidebar = [` Lines: ${stats.lines}`, '', nextType ? ` Next: ${nextType}` : ''];
  if (nextType) {
    for (let y = 0; y < 2; y++) {
      sidebar[3 + y] = ' ' + Array.from({ length: 4 }, (_, x) =>
        SHAPES[nextType].some(([cx, cy]) => cx === x && cy === y) ? '[]' : '  '
      ).join('');
    }
  }
  sidebar[6] = ` Lv: ${levelForLines(stats.lines)}`;
  sidebar[7] = gameOver ? 'GAME OVER' : paused ? ' PAUSED  ' : '         ';
  sidebar[8] = ' P:pause';
  sidebar[9] = ' R:reset';
  return [
    `Tetris  Score: ${stats.score}`,
    border,
    ...cells.map((row, y) => `|${row.join('')}|${sidebar[y] ?? ''}`),
    border,
    '←→ ↑turn ↓drop Spc:hard ^C:quit',
  ].join('\n');
}
