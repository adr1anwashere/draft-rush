import { describe, expect, it } from "vitest";
import { resolveDuel } from "../src/engine/duel";
import { hero } from "./helpers";

describe("duel resolution", () => {
  it("adds the role counter bonus to power", () => {
    const result = resolveDuel(hero("bastion"), hero("prism"));

    expect(result.playerScore).toBe(3.5);
    expect(result.coachScore).toBe(2.5);
    expect(result.winner).toBe("player");
  });

  it("returns an even duel when neutral roles have equal power", () => {
    const result = resolveDuel(hero("bastion"), hero("shard"));

    expect(result.playerScore).toBe(3);
    expect(result.coachScore).toBe(3);
    expect(result.winner).toBe("even");
  });
});