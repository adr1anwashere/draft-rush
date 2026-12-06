import { HEROES, type HeroId } from "../src/engine/heroes";

export function hero(id: HeroId) {
  const foundHero = HEROES.find((candidate) => candidate.id === id);
  if (!foundHero) {
    throw new Error(`Unknown test hero: ${id}`);
  }
  return foundHero;
}