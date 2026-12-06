import { describe, expect, it } from "vitest";
import { getCoachNoteKind } from "../src/engine/coachNote";
import type { HeroId } from "../src/engine/heroes";
import { applySeriesAction, createSeries } from "../src/engine/series";

function completeRound(heroIds: readonly HeroId[]) {
  let state = createSeries(17, "alternating");
  for (const heroId of heroIds) {
    state = applySeriesAction(state, { type: "pick", heroId });
  }
  const round = state.rounds[0];
  if (!round) {
    throw new Error("The six picks should complete a round.");
  }
  return round;
}

describe("deterministic coach notes", () => {
  it("recognizes when the player found more role counters", () => {
    const round = completeRound([
      "bastion",
      "prism",
      "orbit",
      "echo",
      "shard",
      "vector",
    ]);

    expect(getCoachNoteKind(round)).toBe("player-counter");
  });

  it("recognizes when the coach found more role counters", () => {
    const round = completeRound([
      "prism",
      "bastion",
      "orbit",
      "echo",
      "shard",
      "vector",
    ]);

    expect(getCoachNoteKind(round)).toBe("coach-counter");
  });

  it("uses the neutral note when role-counter counts are even", () => {
    const round = completeRound([
      "bastion",
      "orbit",
      "prism",
      "echo",
      "shard",
      "vector",
    ]);

    expect(getCoachNoteKind(round)).toBe("even-match");
  });
});