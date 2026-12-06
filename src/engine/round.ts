import { resolveDuel, type DuelResult } from "./duel";
import type { Hero } from "./heroes";
import type { Side, SideWins } from "./types";

export interface RoundResult {
  readonly initiative: Side;
  readonly duels: readonly DuelResult[];
  readonly wins: SideWins;
  readonly winner: Side;
}

export function resolveRound(
  playerTeam: readonly Hero[],
  coachTeam: readonly Hero[],
  initiative: Side,
): RoundResult {
  if (playerTeam.length !== 3 || coachTeam.length !== 3) {
    throw new RangeError("Each round must contain exactly three heroes per side.");
  }

  const duels = playerTeam.map((playerHero, index) => {
    const coachHero = coachTeam[index];
    if (!coachHero) {
      throw new RangeError("Each player hero must have a coach opponent in its slot.");
    }
    return resolveDuel(playerHero, coachHero);
  });
  const wins: SideWins = {
    player: duels.filter((duel) => duel.winner === "player").length,
    coach: duels.filter((duel) => duel.winner === "coach").length,
  };

  return {
    initiative,
    duels,
    wins,
    winner: wins.player === wins.coach ? initiative : wins.player > wins.coach ? "player" : "coach",
  };
}