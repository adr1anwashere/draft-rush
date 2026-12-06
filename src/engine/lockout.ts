import { HEROES, type Hero, type HeroId } from "./heroes";
import type { Side } from "./types";

export interface HeroPick {
  readonly side: Side;
  readonly heroId: HeroId;
}

export function getAvailableHeroes(
  side: Side,
  previousPicks: readonly HeroPick[],
  currentPicks: readonly HeroPick[],
): readonly Hero[] {
  const previouslyUsed = new Set(
    previousPicks.filter((pick) => pick.side === side).map((pick) => pick.heroId),
  );
  const takenThisRound = new Set(currentPicks.map((pick) => pick.heroId));

  return HEROES.filter(
    (hero) => !previouslyUsed.has(hero.id) && !takenThisRound.has(hero.id),
  );
}