// Spawn orientations, with coordinates relative to the piece's top-left corner.
export const SHAPES = Object.freeze(Object.fromEntries(Object.entries({
  I: [[0, 0], [1, 0], [2, 0], [3, 0]],
  J: [[0, 0], [0, 1], [1, 1], [2, 1]],
  L: [[2, 0], [0, 1], [1, 1], [2, 1]],
  O: [[0, 0], [1, 0], [0, 1], [1, 1]],
  S: [[1, 0], [2, 0], [0, 1], [1, 1]],
  T: [[1, 0], [0, 1], [1, 1], [2, 1]],
  Z: [[0, 0], [1, 0], [1, 1], [2, 1]],
}).map(([type, cells]) => [type, Object.freeze(cells.map(Object.freeze))])));

export const PIECE_TYPES = Object.freeze(Object.keys(SHAPES));

export function createBag(random = Math.random) {
  let pieces = [];
  return {
    peek() {
      if (pieces.length === 0) {
        pieces = [...PIECE_TYPES];
        for (let i = pieces.length - 1; i > 0; i--) {
          const j = Math.floor(random() * (i + 1));
          [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
        }
      }
      return pieces.at(-1);
    },
    next() {
      const type = this.peek();
      pieces.pop();
      return type;
    },
  };
}

export function spawnPiece(type, boardWidth = 10) {
  const width = Math.max(...SHAPES[type].map(([x]) => x)) + 1;
  return { type, x: Math.floor((boardWidth - width) / 2), y: 0 };
}

export function pieceCells(piece) {
  let cells = SHAPES[piece.type];
  for (let turn = 0; turn < (piece.rotation ?? 0); turn++) {
    const height = Math.max(...cells.map(([, y]) => y)) + 1;
    cells = cells.map(([x, y]) => [height - 1 - y, x]);
  }
  return cells.map(([x, y]) => [piece.x + x, piece.y + y]);
}
