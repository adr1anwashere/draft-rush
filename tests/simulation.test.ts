import { describe, expect, it } from "vitest";
import { HEROES } from "../src/engine/heroes";
import { runSimulation } from "../sim/simulator";

describe("seeded policy-pairing simulation", () => {
  it("reproduces all summary metrics from the same seed", () => {
    const first = runSimulation(20261206, 3);
    const second = runSimulation(20261206, 3);

    expect(first).toEqual(second);
    expect(first.draftOrder).toBe("rotating-counter");
    expect(first.totalSeries).toBe(27);
    expect(first.pairings).toHaveLength(9);
    expect(first.heroes).toHaveLength(HEROES.length);
    expect(first.totalRounds).toBeGreaterThanOrEqual(first.totalSeries * 2);
    expect(first.totalRounds).toBeLessThanOrEqual(first.totalSeries * 3);
    expect(first.heroes.reduce((total, hero) => total + hero.picks, 0)).toBe(
      first.totalRounds * 6,
    );
  });

  it("rejects invalid simulation inputs", () => {
    expect(() => runSimulation(Number.NaN, 1)).toThrow(RangeError);
    expect(() => runSimulation(1, 0)).toThrow(RangeError);
  });

  it("includes the opt-in draft order in reproducible experimental runs", () => {
    const first = runSimulation(29, 2, "balanced-counter");
    const second = runSimulation(29, 2, "balanced-counter");

    expect(first).toEqual(second);
    expect(first.draftOrder).toBe("balanced-counter");
  });
});