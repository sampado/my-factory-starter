import test from 'node:test';
import assert from 'node:assert/strict';
import { clearRows, scoreForLines } from '../src/lines.js';
import { fall } from '../src/gravity.js';
import { spawnPiece } from '../src/pieces.js';
import { render } from '../src/display.js';

const emptyBoard = () => Array.from({ length: 20 }, () => Array(10).fill(null));

test('no completed rows leaves board and totals unchanged', () => {
  const board = emptyBoard();
  board[19][0] = 'J';
  const saved = structuredClone(board);
  assert.equal(clearRows(board), 0);
  assert.deepEqual(board, saved);
  assert.deepEqual([0, 1, 2, 3, 4].map(scoreForLines), [0, 100, 300, 500, 800]);
});

for (const count of [1, 2, 3, 4]) {
  test(`locking clears ${count} rows simultaneously and updates cumulative totals`, () => {
    const board = emptyBoard();
    for (let y = 20 - count; y < 20; y++) {
      board[y].fill('J');
      board[y][5] = null;
    }
    board[10][0] = 'T';
    const stats = { score: 100, lines: 1 };
    const piece = { type: 'I', rotation: 1, x: 5, y: 16 };
    const next = fall(board, piece, { next: () => 'O' }, stats);
    assert.deepEqual(next, spawnPiece('O'));
    assert.equal(stats.lines, 1 + count);
    assert.equal(stats.score, 100 + scoreForLines(count));
    assert.equal(board.length, 20);
    assert.ok(board.every(row => row.length === 10));
    assert.equal(board[10 + count][0], 'T');
    assert.ok(board.slice(0, count).flat().every(cell => cell === null));
    assert.equal(board.flat().filter(Boolean).length, 5 - count);
    const display = render(next, board, stats).split('\n');
    assert.equal(display.length, 24);
    assert.ok(display[0].includes(`Score: ${stats.score}`));
    assert.ok(display[2].includes(`Lines: ${stats.lines}`));
  });
}
