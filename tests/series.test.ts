import { describe, expect, it } from "vitest";
import {
  applySeriesAction,
  createSeries,
  getAvailableHeroesForSide,
  getCurrentDrafter,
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

    let state = createSeries(1);
    expect(getCurrentDrafter(state)).toBe("player");
    state = pick(state, "bastion");
    expect(getCurrentDrafter(state)).toBe("coach");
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
        secondsRemaining: 13,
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
    for (let pickIndex = 0; pickIndex < 6; pickIndex += 1) {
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
    let state = finishRound(createSeries(10), [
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