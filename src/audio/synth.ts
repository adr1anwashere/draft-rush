export type GameSound = "pick" | "lock-in" | "timer-warning" | "timer-tick" | "win" | "loss";

interface SoundNote {
  readonly frequency: number;
  readonly offset: number;
  readonly duration: number;
  readonly volume: number;
  readonly type?: OscillatorType;
}

const SOUND_NOTES: Record<GameSound, readonly SoundNote[]> = {
  pick: [{ frequency: 660, offset: 0, duration: 0.055, volume: 0.025, type: "triangle" }],
  "lock-in": [{ frequency: 520, offset: 0, duration: 0.12, volume: 0.035 }],
  "timer-warning": [{ frequency: 440, offset: 0, duration: 0.09, volume: 0.025 }],
  "timer-tick": [{ frequency: 880, offset: 0, duration: 0.045, volume: 0.012, type: "triangle" }],
  win: [
    { frequency: 523, offset: 0, duration: 0.24, volume: 0.03 },
    { frequency: 659, offset: 0.07, duration: 0.24, volume: 0.03 },
    { frequency: 784, offset: 0.14, duration: 0.3, volume: 0.03 },
  ],
  loss: [
    { frequency: 392, offset: 0, duration: 0.15, volume: 0.025 },
    { frequency: 330, offset: 0.1, duration: 0.17, volume: 0.025 },
    { frequency: 262, offset: 0.2, duration: 0.22, volume: 0.025 },
  ],
};

type AudioContextFactory = () => AudioContext | null;

function createBrowserAudioContext(): AudioContext | null {
  if (typeof AudioContext === "undefined") {
    return null;
  }
  try {
    return new AudioContext();
  } catch {
    return null;
  }
}

export function createGameSoundPlayer(
  createContext: AudioContextFactory = createBrowserAudioContext,
): (sound: GameSound, muted: boolean) => void {
  let context: AudioContext | null = null;

  return (sound, muted) => {
    if (muted) {
      return;
    }

    try {
      context ??= createContext();
      if (!context || context.state === "closed") {
        return;
      }
      if (context.state === "suspended") {
        void context.resume().catch(() => undefined);
      }

      const currentTime = context.currentTime;
      for (const note of SOUND_NOTES[sound]) {
        const start = currentTime + note.offset;
        const end = start + note.duration;
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = note.type ?? "sine";
        oscillator.frequency.setValueAtTime(note.frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(note.volume, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(end);
      }
    } catch {
      // Audio is optional; unsupported or blocked audio must not interrupt play.
    }
  };
}