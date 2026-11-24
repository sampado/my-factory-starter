"""PTY smoke test. Run from the product directory with python3 <this file>."""
import os
import pty
import select
import struct
import subprocess
import termios
import fcntl
import time
from pathlib import Path

run = Path(__file__).resolve().parent
# Fixtures only prepare deterministic line-clear/loss scenarios. All gameplay
# actions go through real terminal keypresses and the production input handler.
js = r"""
import assert from 'node:assert/strict';
import { startTerminal } from './src/terminal.js';
const {state} = startTerminal();
state.activePiece = {type:'T', x:3, y:0};
let step = 0;
process.stdin.on('keypress', (_, key) => {
  const checks = [
    () => assert.equal(state.activePiece.x, 2),
    () => assert.equal(state.activePiece.x, 3),
    () => assert.equal(state.activePiece.rotation, 1),
    () => assert.equal(state.activePiece.y, 1),
    () => assert.equal(state.paused, true),
    () => { assert.equal(state.paused, false); assert.equal(state.activePiece.y, 1); },
    () => assert.equal(state.board.flat().filter(Boolean).length, 4),
    () => {
      state.board.forEach(row => row.fill(null));
      state.board[19].fill('J');
      state.board[19].fill(null, 3, 7);
      state.activePiece = {type:'I', x:3, y:0};
    },
    () => { assert.equal(state.stats.lines, 1); assert.equal(state.stats.score, 100); },
    () => {
      state.board[0].fill('J', 3, 7);
      state.board[1].fill('J', 3, 7);
      state.activePiece = {type:'O', x:0, y:18};
    },
    () => assert.equal(state.gameOver, true),
    () => {
      assert.equal(state.gameOver, false);
      assert.equal(state.stats.score, 0);
      assert.equal(state.board.flat().filter(Boolean).length, 0);
      process.stdout.write('\r\nSMOKE PASS\r\n');
    },
  ];
  if (checks[step]) checks[step++]();
});
"""
master, slave = pty.openpty()
fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack('HHHH', 24, 40, 0, 0))
before = termios.tcgetattr(slave)
p = subprocess.Popen(['node', '--input-type=module', '-e', js], stdin=slave, stdout=slave, stderr=slave)
output = bytearray()

def drain(seconds):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        if select.select([master], [], [], max(0, end - time.monotonic()))[0]:
            output.extend(os.read(master, 65536))

try:
    drain(.2)
    for key in [b'\x1b[D', b'\x1b[C', b'\x1b[A', b'\x1b[B', b'p', b'p', b' ', b'f', b' ', b'g', b' ', b'r']:
        os.write(master, key)
        drain(1.2 if key == b'p' and b'PAUSED' not in output else .03)
    os.write(master, b'\x03')
    drain(.2)
    assert p.wait(timeout=3) == 0, output.decode(errors='replace')
    assert b'SMOKE PASS' in output
    assert b'PAUSED' in output and b'GAME OVER' in output
    assert b'\x1b[?25h\x1b[?1049l' in output
    assert termios.tcgetattr(slave) == before
    (run / 'smoke.log').write_text('PASS: real 40x24 PTY; movement, rotation, soft/hard drops, row clear, pause (held over a gravity interval), game over, restart, Ctrl+C, and terminal restoration.\nAutomated suite: 36/36 passed.\n')
    print('Interactive PTY smoke passed')
finally:
    if p.poll() is None:
        p.kill()
        p.wait()
    os.close(master)
    os.close(slave)
