import { describe, expect, it } from "vitest";
import { HEROES } from "../src/engine/heroes";
import { getAvailableHeroes, type HeroPick } from "../src/engine/lockout";
import { randomIndex } from "../src/engine/rng";
import { opponentOf, type Side } from "../src/engine/types";

function combinations<T>(values: readonly T[], size: number): T[][] {
  if (size === 0) {
    return [[]];
  }
  if (values.length < size) {
    return [];
  }

  const [first, ...rest] = values;
  if (first === undefined) {
    return [];
  }
  return [
    ...combinations(rest, size - 1).map((combination) => [first, ...combination]),
    ...combinations(rest, size),
  ];
}

describe("hero lockout", () => {
  it("locks a side's previous heroes and all heroes picked this round", () => {
    const previous: HeroPick[] = [
      { side: "player", heroId: "prism" },
      { side: "coach", heroId: "shard" },
    ];
    const current: HeroPick[] = [{ side: "coach", heroId: "bastion" }];
    const available = getAvailableHeroes("player", previous, current);

    expect(available.map((hero) => hero.id)).not.toContain("prism");
    expect(available.map((hero) => hero.id)).not.toContain("bastion");
    expect(available.map((hero) => hero.id)).toContain("shard");
  });

  it("allows a full draft for all 924 shared six-hero lockout sets", () => {
    const allIds = HEROES.map((hero) => hero.id);
    const histories = combinations(allIds, 6);

    expect(histories).toHaveLength(924);
    for (const usedIds of histories) {
      const previous: HeroPick[] = usedIds.flatMap((heroId) => [
        { side: "player" as const, heroId },
        { side: "coach" as const, heroId },
      ]);
      let current: HeroPick[] = [];

      for (let turn = 0; turn < 6; turn += 1) {
        const side = turn % 2 === 0 ? "player" : "coach";
        const available = getAvailableHeroes(side, previous, current);
        expect(available.length).toBeGreaterThan(0);
        const choice = available[0];
        if (!choice) {
          throw new Error("A legal draft must always have a choice.");
        }
        current = [...current, { side, heroId: choice.id }];
      }

      expect(current.filter((pick) => pick.side === "player")).toHaveLength(3);
      expect(current.filter((pick) => pick.side === "coach")).toHaveLength(3);
    }
  });

  it("keeps both sides able to complete a third draft after generated legal histories", () => {
    for (let initialSeed = 1; initialSeed <= 250; initialSeed += 1) {
      let seed = initialSeed;
      let previousPicks: HeroPick[] = [];

      for (const starter of ["player", "coach"] as const) {
        const draft = generateDraft(seed, starter, previousPicks);
        seed = draft.seed;
        previousPicks = [...previousPicks, ...draft.picks];
      }

      const thirdRound = generateDraft(seed, "player", previousPicks);
      expect(thirdRound.picks.filter((pick) => pick.side === "player")).toHaveLength(3);
      expect(thirdRound.picks.filter((pick) => pick.side === "coach")).toHaveLength(3);
    }
  });
});

function generateDraft(seed: number, starter: Side, previousPicks: readonly HeroPick[]) {
  let nextSeed = seed;
  let picks: HeroPick[] = [];

  for (let turn = 0; turn < 6; turn += 1) {
    const side = turn % 2 === 0 ? starter : opponentOf(starter);
    const available = getAvailableHeroes(side, previousPicks, picks);
    expect(available.length).toBeGreaterThan(0);
    const random = randomIndex(nextSeed, available.length);
    const selected = available[random.index];
    if (!selected) {
      throw new Error("A generated legal draft must have an available hero.");
    }
    nextSeed = random.nextSeed;
    picks = [...picks, { side, heroId: selected.id }];
  }

  return { seed: nextSeed, picks };
}