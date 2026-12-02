import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Board from "../components/board";
import { useSounds } from "../hooks/useSounds";
import { chooseComputerMove } from "../utils/ai";
import { applyMove, Color, createBoard, getAllMoves, getMovesForPiece, Move } from "../utils/checkers";

export type Mode = "two" | "computer";
type Props = { mode: Mode; soundOn: boolean; onBack: () => void };

export default function GameScreen({ mode, soundOn, onBack }: Props) {
  const sounds = useSounds(soundOn);
  const [board, setBoard] = useState(createBoard());
  const [turn, setTurn] = useState<Color>("red");
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [lockedPiece, setLockedPiece] = useState<[number, number] | null>(null);
  const [winner, setWinner] = useState<Color | null>(null);
  const [bubbleMsg, setBubbleMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // In computer mode the human is red and the computer is black
  const isHumanTurn = mode === "two" || turn === "red";

  const legalMoves: Move[] = lockedPiece
    ? getMovesForPiece(board, lockedPiece[0], lockedPiece[1]).filter((m) => m.captured)
    : getAllMoves(board, turn);

  const mustCapture = !winner && legalMoves.length > 0 && !!legalMoves[0].captured;

  const forcedFrom: [number, number][] =
    isHumanTurn && mustCapture
      ? Array.from(new Set(legalMoves.map((m) => m.from.join(",")))).map(
          (s) => s.split(",").map(Number) as [number, number]
        )
      : [];

  const targets: [number, number][] =
    isHumanTurn && selected
      ? legalMoves
          .filter((m) => m.from[0] === selected[0] && m.from[1] === selected[1])
          .map((m) => m.to)
      : [];

  function warn(msg: string) {
    sounds.error();
    setBubbleMsg(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setBubbleMsg(null), 1500);
  }

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function performMove(move: Move) {
    const { board: newBoard, promoted } = applyMove(board, move);
    setBoard(newBoard);

    if (promoted) sounds.king();
    else if (move.captured) sounds.capture();
    else sounds.move();

    const [r, c] = move.to;

    // Multi-jump: the same piece must keep capturing
    if (move.captured && !promoted) {
      const more = getMovesForPiece(newBoard, r, c).filter((m) => m.captured);
      if (more.length > 0) {
        setSelected([r, c]);
        setLockedPiece([r, c]);
        return;
      }
    }

    const next: Color = turn === "red" ? "black" : "red";
    setSelected(null);
    setLockedPiece(null);
    if (getAllMoves(newBoard, next).length === 0) {
      setWinner(turn);
      if (mode === "two" || turn === "red") setTimeout(() => sounds.win(), 250);
      else setTimeout(() => sounds.error(), 250);
    } else {
      setTurn(next);
    }
  }

  // Computer's turn
  useEffect(() => {
    if (mode !== "computer" || turn !== "black" || winner) return;
    const id = setTimeout(() => {
      const move = chooseComputerMove(board, "black", lockedPiece);
      if (move) performMove(move);
    }, 700);
    return () => clearTimeout(id);
  }, [board, turn, lockedPiece, winner, mode]);

  function handlePress(r: number, c: number) {
    if (winner) return;

    if (!isHumanTurn) {
      warn("Computer is thinking... 🤔");
      return;
    }

    const piece = board[r][c];

    if (piece && piece.color !== turn) {
      warn(
        mode === "two"
          ? `Not your turn! ${turn.toUpperCase()} is playing.`
          : "Not your turn! Wait for the computer."
      );
      return;
    }

    if (piece && piece.color === turn && !lockedPiece) {
      const canMove = legalMoves.some((m) => m.from[0] === r && m.from[1] === c);
      if (!canMove) {
        warn(mustCapture ? "You must capture! Tap a pulsing piece. ⚠️" : "That piece can't move.");
        setSelected(null);
        return;
      }
      setSelected([r, c]);
      return;
    }

    if (!selected) return;

    const move = legalMoves.find(
      (m) =>
        m.from[0] === selected[0] &&
        m.from[1] === selected[1] &&
        m.to[0] === r &&
        m.to[1] === c
    );
    if (!move) {
      if (lockedPiece) warn("Keep jumping with the same piece! ⚠️");
      else setSelected(null);
      return;
    }

    performMove(move);
  }

  function reset() {
    setBoard(createBoard());
    setTurn("red");
    setSelected(null);
    setLockedPiece(null);
    setWinner(null);
    setBubbleMsg(null);
  }

  const winText = winner
    ? mode === "computer"
      ? winner === "red"
        ? "You win! 🎉"
        : "Computer wins!"
      : `${winner.toUpperCase()} wins! 🎉`
    : null;

  const statusText =
    mode === "computer"
      ? isHumanTurn
        ? "Your turn"
        : "Computer is thinking..."
      : `${turn.toUpperCase()}'s turn`;

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={onBack}>
          <Text style={styles.back}>← Menu</Text>
        </Pressable>
        <Text style={styles.mode}>{mode === "computer" ? "vs Computer" : "2 Players"}</Text>
      </View>

      <View style={styles.statusRow}>
        <View style={[styles.dot, { backgroundColor: turn === "red" ? "#d33" : "#222" }]} />
        <Text style={styles.status}>{winner ? "Game over" : statusText}</Text>
      </View>
      <Text style={styles.warning}>{forcedFrom.length > 0 ? "⚠️ You must capture!" : " "}</Text>

      <Board
        board={board}
        selected={selected}
        targets={targets}
        capture={mustCapture}
        forcedFrom={forcedFrom}
        bubble={winText ?? bubbleMsg}
        onPress={handlePress}
      />

      <Pressable style={styles.button} onPress={reset}>
        <Text style={styles.buttonText}>New game</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    alignItems: "center",
    paddingTop: 48,
    gap: 12,
  },
  topBar: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  back: { color: "#ffd33d", fontSize: 18, fontWeight: "bold" },
  mode: { color: "#aaa", fontSize: 16 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: "#fff" },
  status: { color: "#fff", fontSize: 22, fontWeight: "bold" },
  warning: { color: "#ff6b60", fontSize: 16, fontWeight: "bold", minHeight: 22 },
  button: {
    backgroundColor: "#ffd33d",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  buttonText: { color: "#25292e", fontSize: 16, fontWeight: "bold" },
});