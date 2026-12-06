import type { Hero } from "../engine/heroes";
import {
  chooseHighestValue,
  currentPickValue,
  draftPickValue,
  expectedRoleAdvantage,
  getPickContext,
} from "./helpers";
import type { CoachPolicy } from "./types";

const FUTURE_LOCKOUT_WEIGHT = 0.15;

function projectedValue(hero: Hero, opponentHeroes: readonly Hero[]): number {
  return draftPickValue(hero, expectedRoleAdvantage(hero, opponentHeroes));
}

function bestFuturePicks(
  heroes: readonly Hero[],
  count: number,
  opponentHeroes: readonly Hero[],
): { readonly score: number; readonly ids: ReadonlySet<string> } {
  const ranked = heroes
    .map((hero) => ({ hero, value: projectedValue(hero, opponentHeroes) }))
    .sort((first, second) => second.value - first.value);
  const selected = ranked.slice(0, count);
  return {
    score: selected.reduce((total, entry) => total + entry.value, 0),
    ids: new Set(selected.map((entry) => entry.hero.id)),
  };
}

export const pickHard: CoachPolicy = (state, side, seed) => {
  const context = getPickContext(state, side);
  const futureSlotsThisRound = 2 - context.currentSlot;
  const futureRounds = 2 - state.rounds.length;

  return chooseHighestValue(
    context.available,
    (hero) => {
      const currentValue = currentPickValue(hero, context);
      const remainingHeroes = context.available.filter(
        (candidate) => candidate.id !== hero.id,
      );
      const currentPlan = bestFuturePicks(
        remainingHeroes,
        futureSlotsThisRound,
        context.opponentAvailable,
      );
      const reserve = remainingHeroes.filter(
        (candidate) => !currentPlan.ids.has(candidate.id),
      );
      const futurePlan = bestFuturePicks(
        reserve,
        futureRounds * 3,
        context.opponentAvailable,
      );

      return (
        currentValue +
        currentPlan.score +
        futurePlan.score * FUTURE_LOCKOUT_WEIGHT
      );
    },
    seed,
  );
};