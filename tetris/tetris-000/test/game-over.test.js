import test from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, createGame, gravityDelay } from '../src/gameplay.js';
import { canPlace } from '../src/movement.js';
import { render } from '../src/display.js';

for (const action of ['tick', 'down', 'space']) {
  test(`${action}: blocked next spawn ends play without overwriting settled blocks`, () => {
    const state = createGame();
    state.activePiece = { type: 'O', x: 0, y: 18 };
    state.bag = { next: () => 'T' };
    state.board[0][4] = 'J';
    applyAction(state, action);
    assert.equal(state.gameOver, true);
    assert.equal(state.activePiece, null);
    assert.equal(state.board[0][4], 'J');
    assert.equal(state.board[19][0], 'O');
    const snapshot = structuredClone({ ...state, bag: null });
    for (const input of ['tick', 'down', 'space', 'left', 'right', 'up', 'p']) applyAction(state, input);
    assert.deepEqual({ ...state, bag: null }, snapshot);
  });
}

test('restart resets board, score, lines, level, pause, loss and piece bag', () => {
  const state = createGame();
  const oldBag = state.bag;
  state.board[19].fill('J');
  state.stats = { score: 1000, lines: 30 };
  state.paused = true;
  state.gameOver = true;
  state.activePiece = null;
  applyAction(state, 'r');
  assert.equal(state.gameOver, false);
  assert.equal(state.paused, false);
  assert.deepEqual(state.stats, { score: 0, lines: 0 });
  assert.equal(gravityDelay(state.stats.lines), 1000);
  assert.ok(state.board.flat().every(cell => cell === null));
  assert.ok(canPlace(state.board, state.activePiece));
  assert.notEqual(state.bag, oldBag);
  assert.ok(state.bag.peek());
  applyAction(state, 'tick');
  assert.equal(state.activePiece.y, 1);
});

test('game-over message and restart key stay within 24 rows', () => {
  const output = render(null, null, { score: 42, lines: 0 }, 'T', false, true);
  assert.equal(output.split('\n').length, 24);
  assert.match(output, /GAME OVER/);
  assert.match(output, /R:reset/);
  assert.ok(output.split('\n').every(line => line.length <= 31));
  assert.doesNotMatch(render(), /GAME OVER/);
});
