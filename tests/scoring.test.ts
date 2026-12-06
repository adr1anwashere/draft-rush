import { describe, expect, it } from "vitest";
import { resolveRound } from "../src/engine/round";
import { scoreRound } from "../src/engine/scoring";
import { hero } from "./helpers";

describe("series scoring", () => {
  it("awards duel, round, perfect-round, and capped time points", () => {
    const result = resolveRound(
      [hero("bastion"), hero("nova"), hero("fang")],
      [hero("prism"), hero("shard"), hero("orbit")],
      "player",
    );
    const picks = [
      { side: "player" as const, secondsRemaining: 12 },
      { side: "player" as const, secondsRemaining: 12 },
      { side: "player" as const, secondsRemaining: 12 },
    ];

    expect(scoreRound(result, picks)).toEqual({
      duelPoints: 300,
      roundPoints: 150,
      perfectRoundPoints: 100,
      timeBonus: 50,
      total: 600,
    });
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
      scoreRound(result, [{ side: "player", secondsRemaining: 13 }]),
    ).toThrow(RangeError);
  });
});