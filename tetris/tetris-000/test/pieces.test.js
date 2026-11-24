import test from 'node:test';
import assert from 'node:assert/strict';
import { SHAPES, PIECE_TYPES, createBag, spawnPiece, pieceCells } from '../src/pieces.js';
import { BOARD_WIDTH, BOARD_HEIGHT, render } from '../src/display.js';

test('all seven tetrominoes contain four distinct, edge-connected cells', () => {
  assert.deepEqual([...PIECE_TYPES].sort(), ['I', 'J', 'L', 'O', 'S', 'T', 'Z']);
  for (const cells of Object.values(SHAPES)) {
    assert.equal(cells.length, 4);
    assert.equal(new Set(cells.map(String)).size, 4);
    const reached = new Set([0]);
    for (let pass = 0; pass < 4; pass++) {
      cells.forEach(([x, y], i) => {
        if (cells.some(([a, b], j) => reached.has(j) && Math.abs(x - a) + Math.abs(y - b) === 1)) reached.add(i);
      });
    }
    assert.equal(reached.size, 4);
  }
});

test('each consecutive bag contains each type exactly once', () => {
  const bag = createBag();
  for (let i = 0; i < 100; i++) {
    const draws = Array.from({ length: 7 }, () => bag.next());
    assert.deepEqual(draws.sort(), [...PIECE_TYPES].sort());
  }
});

test('bag shuffling uses the supplied random source', () => {
  const draw = (random) => {
    const bag = createBag(random);
    return Array.from({ length: 14 }, () => bag.next());
  };
  assert.deepEqual(draw(() => 0), draw(() => 0));
  assert.notDeepEqual(draw(() => 0), draw(() => 0.999));
});

test('every piece spawns centered, fully visible at the top, in a 24-row display', () => {
  for (const type of PIECE_TYPES) {
    const piece = spawnPiece(type, BOARD_WIDTH);
    const cells = pieceCells(piece);
    const xs = cells.map(([x]) => x);
    assert.ok(Math.abs(Math.min(...xs) - (BOARD_WIDTH - 1 - Math.max(...xs))) <= 1);
    assert.equal(Math.min(...cells.map(([, y]) => y)), 0);
    assert.ok(cells.every(([x, y]) => x >= 0 && x < BOARD_WIDTH && y >= 0 && y < BOARD_HEIGHT));
    const display = render(piece);
    assert.equal((display.match(/\[\]/g) || []).length, 4);
    assert.equal(display.split('\n').length, 24);
    for (const [x, y] of cells) {
      assert.equal(display.split('\n')[y + 2].slice(1 + x * 2, 3 + x * 2), '[]');
    }
  }
});
