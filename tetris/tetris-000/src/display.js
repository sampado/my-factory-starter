export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export function render() {
  const border = `+${'-'.repeat(BOARD_WIDTH * 2)}+`;
  const row = `|${' '.repeat(BOARD_WIDTH * 2)}|`;
  return [
    'Tetris  Score: 0',
    border,
    ...Array(BOARD_HEIGHT).fill(row),
    border,
    'Ctrl+C: quit',
  ].join('\n');
}
