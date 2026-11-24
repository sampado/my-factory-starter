import test from 'node:test';
import assert from 'node:assert/strict';
import { hardDrop } from '../src/gravity.js';
import { createBag, spawnPiece, pieceCells, PIECE_TYPES } from '../src/pieces.js';
import { render } from '../src/display.js';

const emptyBoard = () => Array.from({ length: 20 }, () => Array(10).fill(null));

test('hard drop lands on the floor and immediately spawns exactly one piece', () => {
  const board = emptyBoard();
  let draws = 0;
  const next = hardDrop(board, spawnPiece('O'), { next() { draws++; return 'T'; } });
  assert.deepEqual(next, spawnPiece('T'));
  assert.equal(draws, 1);
  assert.equal(board.flat().filter(Boolean).length, 4);
  for (const [x, y] of pieceCells({ ...spawnPiece('O'), y: 18 })) assert.equal(board[y][x], 'O');
});

test('hard drop stops above a stack without overwriting it', () => {
  const board = emptyBoard();
  board[15][4] = 'J';
  hardDrop(board, spawnPiece('O'), { next: () => 'I' });
  assert.equal(board[15][4], 'J');
  for (const [x, y] of pieceCells({ ...spawnPiece('O'), y: 13 })) assert.equal(board[y][x], 'O');
});

test('hard drop clears rows and updates stats, including when already grounded', () => {
  const board = emptyBoard();
  board[19].fill('J');
  board[19].fill(null, 3, 7);
  const stats = { score: 0, lines: 0 };
  hardDrop(board, { ...spawnPiece('I'), y: 19 }, { next: () => 'T' }, stats);
  assert.equal(stats.lines, 1);
  assert.ok(stats.score > 0);
  assert.ok(board.flat().every(cell => cell === null));
  assert.equal(hardDrop(board, null, { next() { assert.fail(); } }), null);
});

test('peek is stable and matches the next draw across bag boundaries', () => {
  const bag = createBag();
  for (let round = 0; round < 3; round++) {
    const drawn = [];
    for (let i = 0; i < 7; i++) {
      const preview = bag.peek();
      assert.equal(bag.peek(), preview);
      assert.equal(bag.next(), preview);
      drawn.push(preview);
    }
    assert.deepEqual(drawn.sort(), [...PIECE_TYPES].sort());
  }
});

test('each preview shows four cells within the 24-row display', () => {
  for (const type of PIECE_TYPES) {
    const rows = render(null, null, { score: 0, lines: 0 }, type).split('\n');
    assert.equal(rows.length, 24);
    assert.match(rows[4], new RegExp(`Next: ${type}`));
    assert.equal((rows.slice(5, 7).join('').match(/\[\]/g) ?? []).length, 4);
    assert.ok(rows.every(row => row.length <= 31));
    assert.match(rows[23], /Spc:hard/);
  }
});
