import { describe, expect, it } from "vitest";
import { HEROES, getHero, type HeroId } from "../src/engine/heroes";

describe("hero roster", () => {
  it("contains the 12 blueprint heroes with unique shapes and colors", () => {
    expect(HEROES).toHaveLength(12);
    expect(new Set(HEROES.map((hero) => hero.id)).size).toBe(12);
    expect(new Set(HEROES.map((hero) => hero.shape)).size).toBe(12);
    expect(new Set(HEROES.map((hero) => hero.color)).size).toBe(12);
  });

  it("keeps power values in the allowed range and resolves IDs", () => {
    for (const hero of HEROES) {
      expect(hero.power).toBeGreaterThanOrEqual(1);
      expect(hero.power).toBeLessThanOrEqual(5);
      expect(getHero(hero.id)).toEqual(hero);
    }
  });

  it("rejects an unknown hero ID", () => {
    expect(() => getHero("unknown" as HeroId)).toThrow(RangeError);
  });
});