import { chooseRandomHero, getPickContext } from "./helpers";
import type { CoachPolicy } from "./types";

export const pickEasy: CoachPolicy = (state, side, seed) => {
  const context = getPickContext(state, side);
  return chooseRandomHero(context.available, seed);
};