import { describe, expect, it } from "vitest";
import { AI_POLICIES, pickHard, pickNormal, POLICY_IDS } from "../src/ai";
import { getHero } from "../src/engine/heroes";
import { nextRandom } from "../src/engine/rng";
import { currentPickValue } from "../src/ai/helpers";
import {
  applySeriesAction,
  createSeries,
  getAvailableHeroesForSide,
} from "../src/engine/series";
import type { Side } from "../src/engine/types";

describe("seeded AI policies", () => {
  it("choose available heroes deterministically for the same seed", () => {
    const state = createSeries(123);

    for (const policyId of POLICY_IDS) {
      const policy = AI_POLICIES[policyId];
      const first = policy(state, "player", 456);
      const second = policy(state, "player", 456);

      expect(first).toEqual(second);
      expect(getAvailableHeroesForSide(state, "player")).toContainEqual(
        getHero(first.heroId),
      );
    }
  });

  it("Normal can counter a visible opposing pick", () => {
    const state = applySeriesAction(createSeries(1), {
      type: "pick",
      heroId: "prism",
    });
    const seed = Array.from({ length: 100 }, (_, candidate) => candidate).find(
      (candidate) => nextRandom(candidate).value >= 0.12,
    );

    if (seed === undefined) {
      throw new Error("A non-mistake seed should be available in the sample.");
    }
    expect(getHero(pickNormal(state, "coach", seed).heroId).role).toBe("Guard");
  });

  it("applies role and counter-pick draft biases", () => {
    expect(
      currentPickValue(getHero("bastion"), {
        available: [getHero("bastion")],
        opponentAvailable: [],
        opponentHero: getHero("prism"),
        currentSlot: 0,
      }),
    ).toBe(1.6);
  });

  it("does not apply counter-pick bias to an opening pick", () => {
    expect(
      currentPickValue(getHero("bastion"), {
        available: [getHero("bastion")],
        opponentAvailable: [],
        opponentHero: undefined,
        currentSlot: 0,
      }),
    ).toBe(1.25);
  });

  it("Hard does not reuse its own heroes after a round lockout", () => {
    let state = createSeries(29);
    const firstRoundOrder = [
      "prism",
      "bastion",
      "nova",
      "shard",
      "comet",
      "fang",
    ] as const;
    for (const heroId of firstRoundOrder) {
      state = applySeriesAction(state, { type: "pick", heroId });
    }
    state = applySeriesAction(state, { type: "continue" });
    const coachPick = AI_POLICIES.easy(state, "coach", 31);
    state = applySeriesAction(state, { type: "pick", heroId: coachPick.heroId });

    const usedByPlayer = new Set(
      state.rounds.flatMap((round) =>
        round.picks.filter((pick) => pick.side === "player").map((pick) => pick.heroId),
      ),
    );
    const decision = pickHard(state, "player", 37);

    expect(usedByPlayer.has(decision.heroId)).toBe(false);
    expect(getAvailableHeroesForSide(state, "player").map((hero) => hero.id)).toContain(
      decision.heroId,
    );
  });

  it("rejects calls for a side that is not currently drafting", () => {
    const state = createSeries(5);
    const wrongSide: Side = "coach";

    expect(() => pickHard(state, wrongSide, 9)).toThrow(
      "A policy can only choose for the side whose turn it is.",
    );
  });
});