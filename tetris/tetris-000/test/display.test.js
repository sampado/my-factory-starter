import test from 'node:test';
import assert from 'node:assert/strict';
import { BOARD_WIDTH, BOARD_HEIGHT, render } from '../src/display.js';

test('empty board is ten cells wide and twenty rows tall', () => {
  const lines = render().split('\n');
  assert.equal(BOARD_WIDTH, 10);
  assert.equal(BOARD_HEIGHT, 20);
  assert.deepEqual(lines.slice(2, 22).map(line => line.slice(0, 22)), Array(20).fill(`|${' '.repeat(20)}|`));
  assert.equal(lines[1], '+--------------------+');
  assert.equal(lines[22], lines[1]);
});

test('score, borders, and controls fit in 24 terminal rows', () => {
  const lines = render().split('\n');
  assert.equal(lines.length, 24);
  assert.match(lines[0], /Score: 0/);
  assert.match(lines[23], /\^C:quit/);
  assert.match(lines[23], /↓drop/);
  assert.match(lines[2], /Lines: 0/);
  assert.ok(lines.every((line) => line.length <= 31));
});
