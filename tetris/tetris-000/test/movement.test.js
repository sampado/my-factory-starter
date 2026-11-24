import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnPiece, pieceCells, PIECE_TYPES } from '../src/pieces.js';
import { canPlace, movePiece, rotatePiece } from '../src/movement.js';
import { render } from '../src/display.js';

const emptyBoard = () => Array.from({ length: 20 }, () => Array(10).fill(null));

test('horizontal movement stops at walls and settled blocks', () => {
  const board = emptyBoard();
  let piece = spawnPiece('O');
  assert.equal(movePiece(board, piece, -1).x, piece.x - 1);
  assert.equal(movePiece(board, piece, 1).x, piece.x + 1);
  for (let i = 0; i < 10; i++) piece = movePiece(board, piece, -1);
  assert.equal(piece.x, 0);
  assert.equal(movePiece(board, piece, -1), piece);
  for (let i = 0; i < 10; i++) piece = movePiece(board, piece, 1);
  assert.equal(piece.x, 8);
  assert.equal(movePiece(board, piece, 1), piece);
  board[0][7] = 'T';
  assert.equal(movePiece(board, piece, -1), piece);
});

test('clockwise rotation preserves four cells and returns after four turns', () => {
  const board = emptyBoard();
  for (const type of PIECE_TYPES) {
    let piece = spawnPiece(type);
    const original = pieceCells(piece).map(String).sort();
    for (let i = 0; i < 4; i++) {
      piece = rotatePiece(board, piece);
      assert.equal(new Set(pieceCells(piece).map(String)).size, 4);
      assert.ok(canPlace(board, piece));
    }
    assert.deepEqual(pieceCells(piece).map(String).sort(), original);
  }
  const turned = rotatePiece(board, spawnPiece('T'));
  assert.deepEqual(pieceCells(turned), [[4, 1], [3, 0], [3, 1], [3, 2]]);
});

test('rotation is rejected at walls, floor, and settled blocks without mutation', () => {
  const board = emptyBoard();
  const vertical = { type: 'I', x: 9, y: 0, rotation: 1 };
  assert.ok(canPlace(board, vertical));
  assert.equal(rotatePiece(board, vertical), vertical);
  const low = { type: 'I', x: 3, y: 19 };
  assert.equal(rotatePiece(board, low), low);
  const piece = spawnPiece('T');
  board[2][3] = 'O';
  assert.equal(rotatePiece(board, piece), piece);
  assert.equal(piece.rotation, undefined);
  assert.equal(board[2][3], 'O');
  assert.equal(render(piece, board).split('\n')[4].slice(7, 9), '[]');
});
