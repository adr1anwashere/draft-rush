import { getHero, type Hero } from "../engine/heroes";
import {
  getAvailableHeroesForSide,
  getCurrentDrafter,
  type SeriesState,
} from "../engine/series";
import { roleAdvantage, type Role } from "../engine/roles";
import { randomIndex } from "../engine/rng";
import { opponentOf, type Side } from "../engine/types";
import type { PickDecision } from "./types";

export const ROLE_DRAFT_WEIGHT = 1;
export const POWER_DRAFT_WEIGHT = 0;

export const ROLE_DRAFT_BIAS: Readonly<Record<Role, number>> = {
  Guard: 1.25,
  Striker: -1.05,
  Assassin: -0.55,
  Control: 1.35,
  Scout: -0.1,
};

export const COUNTER_PICK_DRAFT_BIAS: Readonly<Record<Role, number>> = {
  Guard: -0.15,
  Striker: 0.3,
  Assassin: 0.2,
  Control: 0,
  Scout: -0.25,
};

export interface PickContext {
  readonly available: readonly Hero[];
  readonly opponentAvailable: readonly Hero[];
  readonly opponentHero: Hero | undefined;
  readonly currentSlot: number;
}

export function getPickContext(state: SeriesState, side: Side): PickContext {
  if (state.phase !== "drafting" || getCurrentDrafter(state) !== side) {
    throw new Error("A policy can only choose for the side whose turn it is.");
  }

  const available = getAvailableHeroesForSide(state, side);
  if (available.length === 0) {
    throw new Error(`No heroes remain available for ${side}.`);
  }

  const currentSlot = state.picks.filter((pick) => pick.side === side).length;
  const opponentPick = state.picks.find(
    (pick) => pick.slot === currentSlot && pick.side === opponentOf(side),
  );

  return {
    available,
    opponentAvailable: getAvailableHeroesForSide(state, opponentOf(side)),
    opponentHero: opponentPick ? getHero(opponentPick.heroId) : undefined,
    currentSlot,
  };
}

export function chooseRandomHero(
  available: readonly Hero[],
  seed: number,
): PickDecision {
  const random = randomIndex(seed, available.length);
  const selected = available[random.index];
  if (!selected) {
    throw new Error("The seeded random choice did not select an available hero.");
  }
  return { heroId: selected.id, nextSeed: random.nextSeed };
}

export function expectedRoleAdvantage(
  hero: Hero,
  opponentAvailable: readonly Hero[],
): number {
  if (opponentAvailable.length === 0) {
    return 0;
  }

  const total = opponentAvailable.reduce(
    (sum, opponent) => sum + roleAdvantage(hero.role, opponent.role),
    0,
  );
  return total / opponentAvailable.length;
}

export function currentPickValue(hero: Hero, context: PickContext): number {
  const advantage = context.opponentHero
    ? roleAdvantage(hero.role, context.opponentHero.role)
    : expectedRoleAdvantage(hero, context.opponentAvailable);
  return (
    draftPickValue(hero, advantage) +
    (context.opponentHero ? COUNTER_PICK_DRAFT_BIAS[hero.role] : 0)
  );
}

export function draftPickValue(hero: Hero, roleAdvantageValue: number): number {
  return (
    hero.power * POWER_DRAFT_WEIGHT +
    roleAdvantageValue * ROLE_DRAFT_WEIGHT +
    ROLE_DRAFT_BIAS[hero.role]
  );
}

export function chooseHighestValue(
  available: readonly Hero[],
  valueOf: (hero: Hero) => number,
  seed: number,
): PickDecision {
  const values = available.map((hero) => ({ hero, value: valueOf(hero) }));
  const bestValue = Math.max(...values.map((entry) => entry.value));
  const best = values.filter((entry) => entry.value === bestValue);
  const random = randomIndex(seed, best.length);
  const selected = best[random.index]?.hero;
  if (!selected) {
    throw new Error("The seeded tie-break did not select an available hero.");
  }
  return { heroId: selected.id, nextSeed: random.nextSeed };
}