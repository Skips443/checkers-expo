import { useAudioPlayer } from "expo-audio";

export function useSounds(enabled: boolean) {
  const move = useAudioPlayer(require("../assets/sounds/move.wav"));
  const capture = useAudioPlayer(require("../assets/sounds/capture.wav"));
  const king = useAudioPlayer(require("../assets/sounds/king.wav"));
  const win = useAudioPlayer(require("../assets/sounds/win.wav"));
  const error = useAudioPlayer(require("../assets/sounds/error.wav"));

  const play = (p: ReturnType<typeof useAudioPlayer>) => {
    if (!enabled) return;
    try {
      p.seekTo(0);
      p.play();
    } catch {}
  };

  return {
    move: () => play(move),
    capture: () => play(capture),
    king: () => play(king),
    win: () => play(win),
    error: () => play(error),
  };
}