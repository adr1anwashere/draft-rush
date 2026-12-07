import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HEROES, getHero, type HeroId } from "../src/engine/heroes";
import { HeroGlyph } from "../src/ui/HeroGlyph";

describe("hero roster", () => {
  it("contains the 12 blueprint heroes with unique shapes and colors", () => {
    expect(HEROES).toHaveLength(12);
    expect(new Set(HEROES.map((hero) => hero.id)).size).toBe(12);
    expect(new Set(HEROES.map((hero) => hero.shape)).size).toBe(12);
    expect(new Set(HEROES.map((hero) => hero.color)).size).toBe(12);
    expect(HEROES.map((hero) => hero.shape)).toEqual([
      "triangle",
      "star",
      "bolt",
      "hexagon",
      "square",
      "diamond",
      "crescent",
      "circle",
      "target",
      "cross",
      "arrow",
      "pentagon",
    ]);
  });

  it("renders one clean per-hero emblem without role geometry", () => {
    const glyphs = HEROES.map((hero) =>
      renderToStaticMarkup(createElement(HeroGlyph, { color: hero.color, shape: hero.shape })),
    );

    expect(glyphs).toHaveLength(12);
    for (const [index, markup] of glyphs.entries()) {
      const primitiveCount = (markup.match(/<(?:polygon|rect|path|circle)\b/g) ?? []).length;
      expect(markup).toContain('class="hero-glyph"');
      expect(markup).not.toContain("data-role");
      expect(markup).not.toContain("hero-role-frame");
      expect(primitiveCount).toBe(index === 8 ? 3 : 1);
    }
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