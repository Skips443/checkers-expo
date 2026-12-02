import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { BoardState } from "../utils/checkers";

type Props = {
  board: BoardState;
  selected: [number, number] | null;
  targets: [number, number][];
  capture: boolean;
  forcedFrom: [number, number][];
  bubble: string | null;
  onPress: (r: number, c: number) => void;
};

function Pulse({ size }: { size: number }) {
  const opacity = useRef(new Animated.Value(0.2)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 550, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.2, duration: 550, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        width: size,
        height: size,
        borderWidth: 4,
        borderColor: "#ff3b30",
        backgroundColor: "rgba(255,59,48,0.35)",
        opacity,
      }}
    />
  );
}

export default function Board({
  board,
  selected,
  targets = [],
  capture = false,
  forcedFrom = [],
  bubble = null,
  onPress,
}: Props) {
  const { width } = useWindowDimensions();
  const size = Math.min(width - 20, 420);
  const cell = size / 8;

  return (
    <View style={{ width: size, height: size }}>
      {board.map((row, r) => (
        <View key={r} style={{ flexDirection: "row" }}>
          {row.map((piece, c) => {
            const dark = (r + c) % 2 === 1;
            const isSelected = selected?.[0] === r && selected?.[1] === c;
            const isTarget = targets.some((t) => t[0] === r && t[1] === c);
            const isForced = forcedFrom.some((f) => f[0] === r && f[1] === c);
            return (
              <Pressable
                key={c}
                onPress={() => onPress(r, c)}
                style={[
                  styles.cell,
                  { width: cell, height: cell, backgroundColor: dark ? "#769656" : "#eeeed2" },
                  isSelected && { backgroundColor: "#f6f669" },
                ]}
              >
                {isForced && !isSelected && <Pulse size={cell} />}
                {isTarget && (
                  <View
                    style={[
                      styles.dot,
                      capture && { width: 20, height: 20, borderRadius: 10, backgroundColor: "rgba(255,59,48,0.85)" },
                    ]}
                  />
                )}
                {piece && (
                  <View
                    style={[
                      styles.piece,
                      {
                        width: cell * 0.78,
                        height: cell * 0.78,
                        borderRadius: cell,
                        backgroundColor: piece.color === "red" ? "#d33" : "#222",
                      },
                    ]}
                  >
                    {piece.king && <Text style={styles.king}>K</Text>}
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}

      {bubble && (
        <View pointerEvents="none" style={styles.bubbleWrap}>
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>{bubble}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { alignItems: "center", justifyContent: "center" },
  piece: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.5)",
  },
  king: { color: "#ffd33d", fontWeight: "bold", fontSize: 18 },
  dot: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  bubbleWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  bubble: {
    backgroundColor: "#fff",
    paddingHorizontal: 22,
    paddingVertical: 16,
    borderRadius: 22,
    maxWidth: "80%",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  bubbleText: { color: "#25292e", fontSize: 18, fontWeight: "bold", textAlign: "center" },
});