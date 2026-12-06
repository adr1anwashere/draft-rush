import type { CompletedRound } from "./series";
import { roleAdvantage } from "./roles";

export type CoachNoteKind = "player-counter" | "coach-counter" | "even-match";

export function getCoachNoteKind(round: CompletedRound): CoachNoteKind {
  let playerCounters = 0;
  let coachCounters = 0;

  for (const duel of round.result.duels) {
    const advantage = roleAdvantage(duel.player.role, duel.coach.role);
    if (advantage > 0) {
      playerCounters += 1;
    } else if (advantage < 0) {
      coachCounters += 1;
    }
  }

  if (playerCounters > coachCounters) {
    return "player-counter";
  }
  if (coachCounters > playerCounters) {
    return "coach-counter";
  }
  return "even-match";
}