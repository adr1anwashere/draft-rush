import type { HeroId } from "../engine/heroes";
import type { SeriesState } from "../engine/series";
import type { Side } from "../engine/types";

export const POLICY_IDS = ["easy", "normal", "hard"] as const;

export type PolicyId = (typeof POLICY_IDS)[number];

export interface PickDecision {
  readonly heroId: HeroId;
  readonly nextSeed: number;
}

export type CoachPolicy = (
  state: SeriesState,
  side: Side,
  seed: number,
) => PickDecision;