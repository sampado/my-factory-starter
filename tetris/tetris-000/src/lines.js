const LINE_SCORES = [0, 100, 300, 500, 800];

// Compact surviving rows downward, preserving their order and the board object.
export function clearRows(board) {
  const remaining = board.filter(row => !row.every(Boolean));
  const cleared = board.length - remaining.length;
  const empty = Array.from({ length: cleared }, () => Array(board[0].length).fill(null));
  board.splice(0, board.length, ...empty, ...remaining);
  return cleared;
}

export function scoreForLines(lines) {
  return LINE_SCORES[lines];
}
