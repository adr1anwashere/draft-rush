import { describe, expect, it } from "vitest";
import {
  applySeriesAction,
  createSeries,
  getAvailableHeroesForSide,
  getCurrentDrafter,
  getRoundFirstDrafter,
  getRoundStarter,
  InvalidActionError,
} from "../src/engine/series";
import type { HeroId } from "../src/engine/heroes";

function pick(state: ReturnType<typeof createSeries>, heroId: HeroId) {
  return applySeriesAction(state, { type: "pick", heroId });
}

function finishRound(
  initial: ReturnType<typeof createSeries>,
  heroIds: readonly HeroId[],
) {
  let state = initial;
  for (const heroId of heroIds) {
    state = pick(state, heroId);
  }
  return state;
}

describe("best-of-three draft state machine", () => {
  it("alternates starters and pick order by round", () => {
    expect(getRoundStarter(1)).toBe("player");
    expect(getRoundStarter(2)).toBe("coach");
    expect(getRoundStarter(3)).toBe("player");

    let state = createSeries(1, "alternating");
    expect(getCurrentDrafter(state)).toBe("player");
    state = pick(state, "bastion");
    expect(getCurrentDrafter(state)).toBe("coach");
  });

  it("keeps the default order and supports an opt-in starter-counter experiment", () => {
    const defaultState = createSeries(2);
    expect(defaultState.draftOrder).toBe("rotating-counter");
    expect(getCurrentDrafter(defaultState)).toBe("player");

    let state = createSeries(2, "starter-counter");
    const roundOrders = [
      ["player", "coach", "coach", "player", "coach", "player"],
      ["coach", "player", "player", "coach", "player", "coach"],
    ] as const;
    const expectedSlots = [0, 0, 1, 1, 2, 2];

    for (const [roundIndex, expectedOrder] of roundOrders.entries()) {
      for (const [pickIndex, expectedSide] of expectedOrder.entries()) {
        const side = getCurrentDrafter(state);
        expect(side).toBe(expectedSide);
        const available = getAvailableHeroesForSide(state, side)[0];
        if (!available) {
          throw new Error("An experimental draft turn must have an available hero.");
        }
        state = pick(state, available.id);
        expect(state.picks.at(-1)?.slot).toBe(expectedSlots[pickIndex]);
      }

      if (roundIndex === 0) {
        state = applySeriesAction(state, { type: "continue" });
      }
    }

    state = createSeries(3, "balanced-counter");
    const balancedOrder = ["player", "coach", "player", "coach", "coach", "player"] as const;
    for (const [pickIndex, expectedSide] of balancedOrder.entries()) {
      const side = getCurrentDrafter(state);
      expect(side).toBe(expectedSide);
      const available = getAvailableHeroesForSide(state, side)[0];
      if (!available) {
        throw new Error("An experimental draft turn must have an available hero.");
      }
      state = pick(state, available.id);
      expect(state.picks.at(-1)?.slot).toBe(expectedSlots[pickIndex]);
    }

    const singleCounterOrders = [
      {
        order: "starter-counter-slot1",
        sides: ["coach", "player", "player", "coach", "player", "coach"],
      },
      {
        order: "starter-counter-slot2",
        sides: ["player", "coach", "coach", "player", "player", "coach"],
      },
    ] as const;
    for (const candidate of singleCounterOrders) {
      state = createSeries(4, candidate.order);
      for (const [pickIndex, expectedSide] of candidate.sides.entries()) {
        const side = getCurrentDrafter(state);
        expect(side).toBe(expectedSide);
        const available = getAvailableHeroesForSide(state, side)[0];
        if (!available) {
          throw new Error("An experimental draft turn must have an available hero.");
        }
        state = pick(state, available.id);
        expect(state.picks.at(-1)?.slot).toBe(expectedSlots[pickIndex]);
      }
    }
  });

  it("reports the actual seeded opening drafter for every rotating-counter round", () => {
    let state = createSeries(20261206);

    for (let round = 1; round <= 3; round += 1) {
      expect(getRoundFirstDrafter(state, round)).toBe(getCurrentDrafter(state));
      while (state.phase === "drafting") {
        state = applySeriesAction(state, { type: "timeout" });
      }
      if (round < 3) {
        state = applySeriesAction(state, { type: "continue" });
      }
    }
  });

  it("pairs one pick from each side in every seeded random slot opener", () => {
    function draftSides(seed: number) {
      let state = createSeries(seed, "random-slot-openers");
      const sides = [];
      for (let pickIndex = 0; pickIndex < 6; pickIndex += 1) {
        const side = getCurrentDrafter(state);
        sides.push(side);
        const available = getAvailableHeroesForSide(state, side)[0];
        if (!available) {
          throw new Error("A randomized draft turn must have an available hero.");
        }
        state = pick(state, available.id);
      }

      return state.picks.map((pick) => ({ side: pick.side, slot: pick.slot }));
    }

    const first = draftSides(20261206);
    expect(draftSides(20261206)).toEqual(first);
    for (let slot = 0; slot < 3; slot += 1) {
      expect(first.filter((pick) => pick.slot === slot).map((pick) => pick.side).sort()).toEqual(
        ["coach", "player"],
      );
    }
  });

  it("distributes seeded slot openers across both sides", () => {
    const starterOpenerCounts = [0, 0, 0];

    for (let seed = 0; seed < 1_000; seed += 1) {
      let state = createSeries(seed, "random-slot-openers");
      for (let slot = 0; slot < 3; slot += 1) {
        const starter = getRoundStarter(1);
        if (getCurrentDrafter(state) === starter) {
          starterOpenerCounts[slot] = (starterOpenerCounts[slot] ?? 0) + 1;
        }
        for (let pickIndex = 0; pickIndex < 2; pickIndex += 1) {
          const side = getCurrentDrafter(state);
          const available = getAvailableHeroesForSide(state, side)[0];
          if (!available) {
            throw new Error("A randomized draft turn must have an available hero.");
          }
          state = pick(state, available.id);
        }
      }
    }

    for (const count of starterOpenerCounts) {
      expect(count).toBeGreaterThan(400);
      expect(count).toBeLessThan(600);
    }
  });

  it("rotates the starter counter-pick between the second and third slots", () => {
    function firstSides(seed: number) {
      let state = createSeries(seed, "rotating-counter");
      const sides = [];
      for (let pickIndex = 0; pickIndex < 6; pickIndex += 2) {
        sides.push(getCurrentDrafter(state));
        for (let pairedPick = 0; pairedPick < 2; pairedPick += 1) {
          const side = getCurrentDrafter(state);
          const available = getAvailableHeroesForSide(state, side)[0];
          if (!available) {
            throw new Error("A rotating draft turn must have an available hero.");
          }
          state = pick(state, available.id);
        }
      }

      return sides;
    }

    for (let seed = 0; seed < 100; seed += 1) {
      const first = firstSides(seed);
      expect(firstSides(seed)).toEqual(first);
      expect(first.filter((side) => side === "coach")).toHaveLength(1);
    }
  });

  it("rejects invalid series seeds and round numbers", () => {
    expect(() => createSeries(Number.NaN)).toThrow(RangeError);
    expect(() => getRoundStarter(0)).toThrow(RangeError);
    expect(() => getRoundStarter(4)).toThrow(RangeError);
  });

  it("auto-picks an available hero on timeout and records the flag", () => {
    const state = applySeriesAction(createSeries(27), { type: "timeout" });

    expect(state.picks).toHaveLength(1);
    expect(state.picks[0]?.autoPicked).toBe(true);
    expect(state.picks[0]?.secondsRemaining).toBe(0);
    expect(state.seed).not.toBe(27);
  });

  it("rejects unavailable heroes and actions in the wrong phase", () => {
    let state = pick(createSeries(3), "bastion");
    state = pick(state, "prism");

    expect(() => pick(state, "prism")).toThrow(InvalidActionError);
    expect(() => applySeriesAction(state, { type: "continue" })).toThrow(
      InvalidActionError,
    );
    expect(() =>
      applySeriesAction(createSeries(3), {
        type: "pick",
        heroId: "bastion",
        secondsRemaining: 16,
      }),
    ).toThrow(InvalidActionError);
  });

  it("rejects draft-only queries and actions outside the draft phase", () => {
    const resultState = finishRound(createSeries(3), [
      "bastion",
      "prism",
      "nova",
      "shard",
      "fang",
      "orbit",
    ]);

    expect(() => getCurrentDrafter(resultState)).toThrow(InvalidActionError);
    expect(() => getAvailableHeroesForSide(resultState, "player")).toThrow(
      InvalidActionError,
    );
    expect(() => applySeriesAction(resultState, { type: "timeout" })).toThrow(
      InvalidActionError,
    );
    expect(() => applySeriesAction(resultState, { type: "pick", heroId: "weave" })).toThrow(
      InvalidActionError,
    );
  });

  it("allows a legal third-round draft after two distinct rounds", () => {
    let state = finishRound(createSeries(5), [
      "prism",
      "bastion",
      "orbit",
      "fang",
      "echo",
      "shard",
    ]);
    expect(state.phase).toBe("round-result");

    state = applySeriesAction(state, { type: "continue" });
    state = finishRound(state, [
      "nova",
      "monolith",
      "comet",
      "vector",
      "pulse",
      "weave",
    ]);
    expect(state.phase).toBe("round-result");

    state = applySeriesAction(state, { type: "continue" });
    expect(getRoundStarter(3)).toBe("player");
    const firstThirdRoundSide = getCurrentDrafter(state);
    const firstThirdRoundHero = getAvailableHeroesForSide(state, firstThirdRoundSide)[0];
    if (!firstThirdRoundHero) {
      throw new Error("A legal third-round pick must be available.");
    }
    expect(() =>
      applySeriesAction(state, {
        type: "pick",
        heroId: firstThirdRoundHero.id,
        secondsRemaining: 13,
      }),
    ).toThrow(InvalidActionError);
    state = applySeriesAction(state, {
      type: "pick",
      heroId: firstThirdRoundHero.id,
      secondsRemaining: 12,
    });
    expect(state.picks[0]?.secondsRemaining).toBe(12);

    for (let pickIndex = 1; pickIndex < 6; pickIndex += 1) {
      const side = getCurrentDrafter(state);
      expect(getAvailableHeroesForSide(state, side).length).toBeGreaterThan(0);
      const available = getAvailableHeroesForSide(state, side)[0];
      if (!available) {
        throw new Error("A legal third-round pick must be available.");
      }
      state = pick(state, available.id);
    }

    expect(state.rounds).toHaveLength(3);
    expect(state.phase).toBe("series-result");
  });

  it("ends the series as soon as one side wins twice and awards the series bonus", () => {
    let state = finishRound(createSeries(10, "alternating"), [
      "bastion",
      "prism",
      "nova",
      "shard",
      "fang",
      "orbit",
    ]);
    expect(state.rounds[0]?.result.winner).toBe("player");
    state = applySeriesAction(state, { type: "continue" });
    state = finishRound(state, [
      "fang",
      "prism",
      "pulse",
      "orbit",
      "monolith",
      "echo",
    ]);

    expect(state.phase).toBe("series-result");
    expect(state.rounds).toHaveLength(2);
    expect(state.wins.player).toBe(2);
    expect(state.score).toBeGreaterThanOrEqual(300);
  });
});