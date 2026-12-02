import { applyMove, BoardState, Color, getAllMoves, getMovesForPiece, Move } from "./checkers";

function evaluate(board: BoardState, me: Color): number {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const advance = p.king ? 0 : (p.color === "black" ? r : 7 - r) * 0.1;
      const value = (p.king ? 3 : 1) + advance;
      score += p.color === me ? value : -value;
    }
  }
  return score;
}

export function chooseComputerMove(
  board: BoardState,
  color: Color,
  locked: [number, number] | null
): Move | null {
  const moves = locked
    ? getMovesForPiece(board, locked[0], locked[1]).filter((m) => m.captured)
    : getAllMoves(board, color);
  if (moves.length === 0) return null;

  const opponent: Color = color === "red" ? "black" : "red";
  let bestScore = -Infinity;
  let best: Move[] = [];

  for (const move of moves) {
    const { board: after } = applyMove(board, move);
    const replies = getAllMoves(after, opponent);
    let score: number;
    if (replies.length === 0) {
      score = 1000;
    } else {
      score = Infinity;
      for (const reply of replies) {
        const { board: rb } = applyMove(after, reply);
        score = Math.min(score, evaluate(rb, color));
      }
    }
    if (score > bestScore + 1e-9) {
      bestScore = score;
      best = [move];
    } else if (Math.abs(score - bestScore) <= 1e-9) {
      best.push(move);
    }
  }
  return best[Math.floor(Math.random() * best.length)];
}