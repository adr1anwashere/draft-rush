import { describe, expect, it } from "vitest";
import { resolveRound } from "../src/engine/round";
import { getPickTimerSeconds, scoreRound } from "../src/engine/scoring";
import { hero } from "./helpers";

describe("series scoring", () => {
  it("uses the requested timer duration for each round", () => {
    expect([1, 2, 3].map(getPickTimerSeconds)).toEqual([15, 15, 12]);
    expect(() => getPickTimerSeconds(0)).toThrow(RangeError);
    expect(() => getPickTimerSeconds(4)).toThrow(RangeError);
  });

  it("awards duel, round, perfect-round, and capped time points", () => {
    const result = resolveRound(
      [hero("bastion"), hero("nova"), hero("fang")],
      [hero("prism"), hero("shard"), hero("orbit")],
      "player",
    );
    const picks = [
      { side: "player" as const, secondsRemaining: 15 },
      { side: "player" as const, secondsRemaining: 15 },
      { side: "player" as const, secondsRemaining: 15 },
    ];

    expect(scoreRound(result, picks, 1)).toEqual({
      duelPoints: 300,
      roundPoints: 150,
      perfectRoundPoints: 100,
      timeBonus: 50,
      total: 600,
    });
  });

  it("keeps the maximum time bonus at 50 points in round three", () => {
    const result = resolveRound(
      [hero("bastion"), hero("nova"), hero("fang")],
      [hero("prism"), hero("shard"), hero("orbit")],
      "player",
    );
    const picks = [12, 12, 12].map((secondsRemaining) => ({
      side: "player" as const,
      secondsRemaining,
    }));

    expect(scoreRound(result, picks, 3).timeBonus).toBe(50);
  });

  it("normalizes the time bonus to each round's timer allowance", () => {
    const result = resolveRound(
      [hero("bastion"), hero("nova"), hero("fang")],
      [hero("prism"), hero("shard"), hero("orbit")],
      "player",
    );
    const earlyRoundPicks = [9, 9, 9].map((secondsRemaining) => ({
      side: "player" as const,
      secondsRemaining,
    }));
    const finalRoundPicks = [6, 6, 6].map((secondsRemaining) => ({
      side: "player" as const,
      secondsRemaining,
    }));

    expect(scoreRound(result, earlyRoundPicks, 1).timeBonus).toBe(30);
    expect(scoreRound(result, finalRoundPicks, 3).timeBonus).toBe(25);
  });

  it("awards points for an even duel and respects the no-time-left case", () => {
    const result = resolveRound(
      [hero("bastion"), hero("bastion"), hero("bastion")],
      [hero("shard"), hero("shard"), hero("shard")],
      "coach",
    );

    expect(
      scoreRound(result, [{ side: "player", secondsRemaining: 0 }]).duelPoints,
    ).toBe(120);
    expect(
      scoreRound(result, [{ side: "player", secondsRemaining: 0 }]).timeBonus,
    ).toBe(0);
  });

  it("rejects player pick times outside the timer range", () => {
    const result = resolveRound(
      [hero("bastion"), hero("nova"), hero("fang")],
      [hero("prism"), hero("shard"), hero("orbit")],
      "player",
    );

    expect(() =>
      scoreRound(result, [{ side: "player", secondsRemaining: 16 }], 1),
    ).toThrow(RangeError);
    expect(() =>
      scoreRound(result, [{ side: "player", secondsRemaining: 13 }], 3),
    ).toThrow(RangeError);
  });
});