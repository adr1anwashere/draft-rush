import { describe, expect, it, vi } from "vitest";
import { createGameSoundPlayer } from "../src/audio/synth";

function createAudioContextMock(state: AudioContextState = "running") {
  const oscillator = {
    connect: vi.fn(),
    frequency: { setValueAtTime: vi.fn() },
    start: vi.fn(),
    stop: vi.fn(),
    type: "sine" as OscillatorType,
  };
  const gainNode = {
    connect: vi.fn(),
    gain: {
      exponentialRampToValueAtTime: vi.fn(),
      setValueAtTime: vi.fn(),
    },
  };
  const context = {
    currentTime: 1,
    createGain: vi.fn(() => gainNode),
    createOscillator: vi.fn(() => oscillator),
    destination: {},
    resume: vi.fn(async () => undefined),
    state,
  } as unknown as AudioContext;

  return { context, gainNode, oscillator };
}

describe("synthesized game sounds", () => {
  it("does not create audio while the saved preference is muted", () => {
    const createContext = vi.fn(() => createAudioContextMock().context);
    const playSound = createGameSoundPlayer(createContext);

    playSound("pick", true);

    expect(createContext).not.toHaveBeenCalled();
  });

  it("schedules a short, quiet chord when a series is won", () => {
    const { context, gainNode, oscillator } = createAudioContextMock("suspended");
    const playSound = createGameSoundPlayer(() => context);

    playSound("win", false);

    expect(context.resume).toHaveBeenCalledOnce();
    expect(context.createOscillator).toHaveBeenCalledTimes(3);
    expect(context.createGain).toHaveBeenCalledTimes(3);
    expect(oscillator.start).toHaveBeenCalled();
    expect(oscillator.stop).toHaveBeenCalled();
    expect(gainNode.gain.exponentialRampToValueAtTime).toHaveBeenCalled();
  });

  it("schedules one soft tick when the timer is urgent and audio is enabled", () => {
    const { context, oscillator } = createAudioContextMock();
    const playSound = createGameSoundPlayer(() => context);

    playSound("timer-tick", false);

    expect(context.createOscillator).toHaveBeenCalledOnce();
    expect(oscillator.type).toBe("triangle");
    expect(oscillator.start).toHaveBeenCalledOnce();
  });

  it("fails quietly when WebAudio is unavailable or rejects creation", () => {
    const unavailable = createGameSoundPlayer(() => null);
    const rejected = createGameSoundPlayer(() => {
      throw new Error("Audio unavailable");
    });

    expect(() => unavailable("timer-warning", false)).not.toThrow();
    expect(() => rejected("lock-in", false)).not.toThrow();
  });
});