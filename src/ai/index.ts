import { pickEasy } from "./easy";
import { pickHard } from "./hard";
import { pickNormal } from "./normal";
import type { CoachPolicy, PolicyId } from "./types";

export { pickEasy } from "./easy";
export { pickHard } from "./hard";
export { pickNormal } from "./normal";
export { POLICY_IDS, type CoachPolicy, type PickDecision, type PolicyId } from "./types";

export const AI_POLICIES: Record<PolicyId, CoachPolicy> = {
  easy: pickEasy,
  normal: pickNormal,
  hard: pickHard,
};