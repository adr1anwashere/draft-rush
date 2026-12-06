import { describe, expect, it } from "vitest";
import { ROLES, roleAdvantage, roleBeats } from "../src/engine/roles";

describe("role counter cycle", () => {
  it("follows Guard > Striker > Assassin > Control > Scout > Guard", () => {
    expect(ROLES).toEqual(["Guard", "Striker", "Assassin", "Control", "Scout"]);
    for (let index = 0; index < ROLES.length; index += 1) {
      const current = ROLES[index];
      const next = ROLES[(index + 1) % ROLES.length];
      if (!current || !next) {
        throw new Error("The role cycle must contain every role.");
      }
      expect(roleBeats(current, next)).toBe(true);
      expect(roleAdvantage(current, next)).toBe(0.5);
      expect(roleAdvantage(next, current)).toBe(-0.5);
    }
  });

  it("treats non-adjacent roles as neutral", () => {
    expect(roleAdvantage("Guard", "Assassin")).toBe(0);
    expect(roleAdvantage("Striker", "Control")).toBe(0);
    expect(roleBeats("Scout", "Assassin")).toBe(false);
  });
});