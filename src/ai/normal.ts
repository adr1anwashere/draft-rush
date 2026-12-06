import { nextRandom } from "../engine/rng";
import {
  chooseHighestValue,
  chooseRandomHero,
  currentPickValue,
  getPickContext,
} from "./helpers";
import type { CoachPolicy } from "./types";

const MISTAKE_CHANCE = 0.12;

export const pickNormal: CoachPolicy = (state, side, seed) => {
  const context = getPickContext(state, side);
  const random = nextRandom(seed);

  if (random.value < MISTAKE_CHANCE) {
    return chooseRandomHero(context.available, random.nextSeed);
  }

  return chooseHighestValue(
    context.available,
    (hero) => currentPickValue(hero, context),
    random.nextSeed,
  );
};