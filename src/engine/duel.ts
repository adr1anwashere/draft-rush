import type { Hero } from "./heroes";
import { roleAdvantage } from "./roles";
import type { Side } from "./types";

export type DuelWinner = Side | "even";

export interface DuelResult {
  readonly player: Hero;
  readonly coach: Hero;
  readonly playerScore: number;
  readonly coachScore: number;
  readonly winner: DuelWinner;
}

export function resolveDuel(player: Hero, coach: Hero): DuelResult {
  const playerScore = player.power + roleAdvantage(player.role, coach.role);
  const coachScore = coach.power + roleAdvantage(coach.role, player.role);

  return {
    player,
    coach,
    playerScore,
    coachScore,
    winner:
      playerScore > coachScore ? "player" : playerScore < coachScore ? "coach" : "even",
  };
}