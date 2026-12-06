import { describe, expect, it } from "vitest";
import { nextRandom, randomIndex } from "../src/engine/rng";

describe("seeded random generator", () => {
  it("reproduces the same values for the same seed", () => {
    const first = nextRandom(12345);
    const replay = nextRandom(12345);

    expect(first).toEqual(replay);
  });

  it("advances state even from a zero seed", () => {
    expect(nextRandom(0).nextSeed).not.toBe(0);
  });

  it("returns an index in range and rejects an empty range", () => {
    const result = randomIndex(42, 12);

    expect(result.index).toBeGreaterThanOrEqual(0);
    expect(result.index).toBeLessThan(12);
    expect(() => randomIndex(42, 0)).toThrow(RangeError);
    expect(() => randomIndex(42, -1)).toThrow(RangeError);
  });

  it("rejects seeds that are not safe integers", () => {
    expect(() => nextRandom(Number.NaN)).toThrow(RangeError);
  });
});