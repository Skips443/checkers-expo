import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import type { Mode } from "./GameScreen";

type Props = {
  soundOn: boolean;
  onToggleSound: (value: boolean) => void;
  onStart: (mode: Mode) => void;
};

export default function HomeScreen({ soundOn, onToggleSound, onStart }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🔴 ⚫</Text>
      <Text style={styles.title}>Checkers</Text>
      <Text style={styles.subtitle}>Choose how you want to play</Text>

      <Pressable style={styles.button} onPress={() => onStart("two")}>
        <Text style={styles.buttonText}>👥  2 Players</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={() => onStart("computer")}>
        <Text style={styles.buttonText}>🤖  Play vs Computer</Text>
      </Pressable>

      <View style={styles.soundRow}>
        <Text style={styles.soundText}>🔊  Sound effects</Text>
        <Switch value={soundOn} onValueChange={onToggleSound} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 24,
  },
  logo: { fontSize: 48 },
  title: { color: "#fff", fontSize: 40, fontWeight: "bold" },
  subtitle: { color: "#aaa", fontSize: 16, marginBottom: 16 },
  button: {
    backgroundColor: "#ffd33d",
    width: "100%",
    maxWidth: 320,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: { color: "#25292e", fontSize: 18, fontWeight: "bold" },
  soundRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 320,
    marginTop: 24,
    paddingHorizontal: 8,
  },
  soundText: { color: "#fff", fontSize: 18 },
});