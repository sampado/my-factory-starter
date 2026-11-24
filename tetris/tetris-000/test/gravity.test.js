import test from 'node:test';
import assert from 'node:assert/strict';
import { fall } from '../src/gravity.js';
import { spawnPiece, pieceCells } from '../src/pieces.js';

const emptyBoard = () => Array.from({ length: 20 }, () => Array(10).fill(null));
const noSpawn = { next() { assert.fail('must not spawn while falling'); } };

test('a gravity tick or soft drop advances one row without settling', () => {
  const board = emptyBoard();
  const piece = spawnPiece('T');
  const next = fall(board, piece, noSpawn);
  assert.deepEqual(next, { ...piece, y: 1 });
  assert.equal(piece.y, 0);
  assert.ok(board.flat().every(cell => cell === null));
});

test('falling reaches the floor, locks exactly four cells, and spawns the next piece', () => {
  const board = emptyBoard();
  let piece = spawnPiece('O');
  for (let i = 0; i < 18; i++) piece = fall(board, piece, noSpawn);
  assert.equal(piece.y, 18);
  let draws = 0;
  const next = fall(board, piece, { next() { draws++; return 'I'; } });
  assert.equal(draws, 1);
  assert.deepEqual(next, spawnPiece('I'));
  assert.equal(board.flat().filter(Boolean).length, 4);
  for (const [x, y] of pieceCells(piece)) assert.equal(board[y][x], 'O');
});

test('a piece locks on settled blocks without overwriting them', () => {
  const board = emptyBoard();
  board[19][4] = 'J';
  const piece = { ...spawnPiece('O'), y: 17 };
  assert.deepEqual(fall(board, piece, { next: () => 'T' }), spawnPiece('T'));
  assert.equal(board[19][4], 'J');
  for (const [x, y] of pieceCells(piece)) assert.equal(board[y][x], 'O');
});

test('blocked spawning stops further falls without corrupting settled cells', () => {
  const board = emptyBoard();
  board[0][3] = 'J';
  assert.equal(fall(board, { ...spawnPiece('O'), y: 18 }, { next: () => 'I' }), null);
  const saved = structuredClone(board);
  assert.equal(fall(board, null, noSpawn), null);
  assert.deepEqual(board, saved);
});
