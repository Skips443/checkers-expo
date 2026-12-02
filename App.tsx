import { setAudioModeAsync } from "expo-audio";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import GameScreen, { Mode } from "./screens/GameScreen";
import HomeScreen from "./screens/Homescreen";

type Screen = { name: "home" } | { name: "game"; mode: Mode };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  return (
    <>
      <StatusBar style="light" />
      {screen.name === "home" ? (
        <HomeScreen
          soundOn={soundOn}
          onToggleSound={setSoundOn}
          onStart={(mode) => setScreen({ name: "game", mode })}
        />
      ) : (
        <GameScreen
          mode={screen.mode}
          soundOn={soundOn}
          onBack={() => setScreen({ name: "home" })}
        />
      )}
    </>
  );
}