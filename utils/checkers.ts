export type Color = "red" | "black";
export type Piece = { color: Color; king: boolean } | null;
export type BoardState = Piece[][];
export type Move = {
  from: [number, number];
  to: [number, number];
  captured?: [number, number];
};

export function createBoard(): BoardState {
  const board: BoardState = [];
  for (let r = 0; r < 8; r++) {
    const row: Piece[] = [];
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1 && r < 3) row.push({ color: "black", king: false });
      else if ((r + c) % 2 === 1 && r > 4) row.push({ color: "red", king: false });
      else row.push(null);
    }
    board.push(row);
  }
  return board;
}

const inBounds = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;

export function getMovesForPiece(board: BoardState, r: number, c: number): Move[] {
  const piece = board[r][c];
  if (!piece) return [];
  const rowDirs = piece.king ? [-1, 1] : piece.color === "red" ? [-1] : [1];
  const moves: Move[] = [];
  for (const dr of rowDirs) {
    for (const dc of [-1, 1]) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const target = board[nr][nc];
      if (!target) {
        moves.push({ from: [r, c], to: [nr, nc] });
      } else if (target.color !== piece.color) {
        const jr = r + dr * 2;
        const jc = c + dc * 2;
        if (inBounds(jr, jc) && !board[jr][jc]) {
          moves.push({ from: [r, c], to: [jr, jc], captured: [nr, nc] });
        }
      }
    }
  }
  return moves;
}

// If any capture is available, captures are forced.
export function getAllMoves(board: BoardState, color: Color): Move[] {
  const all: Move[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]?.color === color) all.push(...getMovesForPiece(board, r, c));
    }
  }
  const jumps = all.filter((m) => m.captured);
  return jumps.length > 0 ? jumps : all;
}

export function applyMove(board: BoardState, move: Move) {
  const next = board.map((row) => [...row]);
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  let piece = next[fr][fc]!;
  next[fr][fc] = null;
  let promoted = false;
  if (!piece.king && ((piece.color === "red" && tr === 0) || (piece.color === "black" && tr === 7))) {
    piece = { ...piece, king: true };
    promoted = true;
  }
  next[tr][tc] = piece;
  if (move.captured) next[move.captured[0]][move.captured[1]] = null;
  return { board: next, promoted };
}