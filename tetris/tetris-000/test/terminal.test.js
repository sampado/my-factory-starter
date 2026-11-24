import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import { startTerminal } from '../src/terminal.js';
import { render } from '../src/display.js';

function terminal() {
  const input = new PassThrough();
  input.isTTY = true;
  input.isRaw = false;
  input.setRawMode = value => { input.isRaw = value; };
  const output = new EventEmitter();
  Object.assign(output, { isTTY: true, columns: 40, rows: 24, text: '', write(text) { this.text += text; } });
  const host = new EventEmitter();
  host.stderr = { write(text) { host.error = text; } };
  host.exit = code => { host.code = code; };
  return { input, output, host };
}

test('non-interactive input is rejected without entering raw mode', () => {
  const { input, output, host } = terminal();
  input.isTTY = false;
  startTerminal(input, output, host);
  assert.equal(host.exitCode, 1);
  assert.match(host.error, /interactive terminal/);
  assert.equal(output.text, '');
  assert.equal(input.isRaw, false);
});

test('small terminals freeze input and recover on resize; quit restores terminal', t => {
  const { input, output, host } = terminal();
  output.rows = 10;
  const game = startTerminal(input, output, host);
  t.after(game.quit);
  assert.match(output.text, /Resize to 40x24/);
  const piece = structuredClone(game.state.activePiece);
  input.emit('keypress', '', { name: 'left' });
  assert.deepEqual(game.state.activePiece, piece);
  output.rows = 24;
  output.text = '';
  output.emit('resize');
  assert.match(output.text, /Tetris/);
  assert.equal(output.text.split('\r\n').length, 24);
  assert.ok(!output.text.endsWith('\n'));
  input.emit('keypress', '', { name: 'left' });
  assert.equal(game.state.activePiece.x, piece.x - 1);
  input.emit('keypress', '', { name: 'q' });
  assert.equal(input.isRaw, false);
  assert.equal(host.code, 0);
  assert.ok(output.text.endsWith('\x1b[?25h\x1b[?1049l'));
  assert.equal(output.listenerCount('resize'), 0);
});

test('signals and Ctrl+C restore previous raw mode', () => {
  for (const trigger of ['SIGINT', 'SIGTERM', 'exit', 'key']) {
    const { input, output, host } = terminal();
    input.isRaw = true;
    startTerminal(input, output, host);
    if (trigger === 'key') input.emit('keypress', '', { ctrl: true, name: 'c' });
    else host.emit(trigger);
    assert.equal(input.isRaw, true);
    assert.ok(output.text.endsWith('\x1b[?25h\x1b[?1049l'));
  }
});

test('paused and game-over displays fit the minimum terminal', () => {
  for (const gameOver of [false, true]) {
    const rows = render(null, null, { score: 123456, lines: 100 }, 'I', true, gameOver).split('\n');
    assert.equal(rows.length, 24);
    assert.ok(rows.every(row => row.length < 40));
    assert.match(rows.join('\n'), gameOver ? /GAME OVER/ : /PAUSED/);
  }
});
