import { describe, expect, it } from "vitest";
import { resolveRound } from "../src/engine/round";
import { hero } from "./helpers";

describe("round resolution", () => {
  it("resolves three slot-by-slot duels and counts their winners", () => {
    const result = resolveRound(
      [hero("bastion"), hero("nova"), hero("fang")],
      [hero("prism"), hero("shard"), hero("orbit")],
      "player",
    );

    expect(result.duels).toHaveLength(3);
    expect(result.duels.map((duel) => duel.winner)).toEqual([
      "player",
      "player",
      "player",
    ]);
    expect(result.winner).toBe("player");
    expect(result.wins).toEqual({ player: 3, coach: 0 });
  });

  it("uses the round starter as the tie-breaker", () => {
    const tiedTeam = [hero("bastion"), hero("bastion"), hero("bastion")];
    const result = resolveRound(tiedTeam, tiedTeam, "coach");

    expect(result.duels.every((duel) => duel.winner === "even")).toBe(true);
    expect(result.winner).toBe("coach");
  });

  it("rejects teams that do not contain three heroes", () => {
    expect(() => resolveRound([hero("bastion")], [hero("prism")], "player")).toThrow(
      RangeError,
    );
  });

  it("rejects a missing opponent in a three-slot team", () => {
    const incompleteCoachTeam = new Array<ReturnType<typeof hero>>(3);
    incompleteCoachTeam[0] = hero("prism");
    incompleteCoachTeam[1] = hero("shard");

    expect(() =>
      resolveRound(
        [hero("bastion"), hero("nova"), hero("fang")],
        incompleteCoachTeam,
        "player",
      ),
    ).toThrow(RangeError);
  });
});