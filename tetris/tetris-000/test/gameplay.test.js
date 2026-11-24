import test from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, gravityDelay, levelForLines } from '../src/gameplay.js';
import { spawnPiece } from '../src/pieces.js';
import { render } from '../src/display.js';

const game = () => ({
  board: Array.from({ length: 20 }, () => Array(10).fill(null)),
  activePiece: spawnPiece('O'), bag: { next: () => 'T' },
  stats: { score: 0, lines: 0 }, paused: false,
});

test('levels advance every ten lines and gravity speeds up to a safe floor', () => {
  assert.equal(levelForLines(0), 1);
  assert.equal(levelForLines(9), 1);
  assert.equal(levelForLines(10), 2);
  assert.equal(levelForLines(20), 3);
  assert.equal(gravityDelay(0), 1000);
  assert.ok(gravityDelay(20) < gravityDelay(10));
  assert.ok(gravityDelay(10) < gravityDelay(0));
  assert.equal(gravityDelay(1000), 100);
});

test('a row clear advances the level and gravity speed', () => {
  const state = game();
  state.stats.lines = 9;
  state.board[19].fill('J');
  state.board[19][4] = state.board[19][5] = null;
  applyAction(state, 'space');
  assert.equal(state.stats.lines, 10);
  assert.equal(levelForLines(state.stats.lines), 2);
  assert.equal(gravityDelay(state.stats.lines), 800);
});

test('pause freezes ticks, movement, rotation and drops; resume permits play', () => {
  const state = game();
  applyAction(state, 'p');
  const piece = structuredClone(state.activePiece);
  const board = structuredClone(state.board);
  for (const action of ['tick', 'down', 'space', 'left', 'right', 'up']) applyAction(state, action);
  assert.deepEqual(state.activePiece, piece);
  assert.deepEqual(state.board, board);
  assert.deepEqual(state.stats, { score: 0, lines: 0 });
  applyAction(state, 'p');
  applyAction(state, 'tick');
  assert.equal(state.activePiece.y, piece.y + 1);
});

test('level and pause status fit within the existing 24 rows', () => {
  const lines = render(null, null, { score: 0, lines: 20 }, 'T', true).split('\n');
  assert.equal(lines.length, 24);
  assert.ok(lines.some(line => line.includes('Lv: 3')));
  assert.ok(lines.some(line => line.includes('PAUSED')));
  assert.ok(lines.some(line => line.includes('P:pause')));
  assert.doesNotMatch(render(), /PAUSED/);
});
