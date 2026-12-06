import type { RoundResult } from "./round";
import type { Side } from "./types";

export const POINTS_PER_DUEL_WIN = 100;
export const POINTS_PER_EVEN_DUEL = 40;
export const POINTS_PER_ROUND_WIN = 150;
export const POINTS_PER_PERFECT_ROUND = 100;
export const POINTS_PER_SERIES_WIN = 300;
export const PICK_TIMER_SECONDS = 12;

export interface ScoringPick {
  readonly side: Side;
  readonly secondsRemaining: number;
}

export interface RoundScore {
  readonly duelPoints: number;
  readonly roundPoints: number;
  readonly perfectRoundPoints: number;
  readonly timeBonus: number;
  readonly total: number;
}

export function scoreRound(
  result: RoundResult,
  picks: readonly ScoringPick[],
): RoundScore {
  const playerWins = result.duels.filter((duel) => duel.winner === "player").length;
  const duelPoints = result.duels.reduce((total, duel) => {
    if (duel.winner === "player") {
      return total + POINTS_PER_DUEL_WIN;
    }
    if (duel.winner === "even") {
      return total + POINTS_PER_EVEN_DUEL;
    }
    return total;
  }, 0);
  const playerSeconds = picks
    .filter((pick) => pick.side === "player")
    .reduce((total, pick) => {
      if (
        !Number.isFinite(pick.secondsRemaining) ||
        pick.secondsRemaining < 0 ||
        pick.secondsRemaining > PICK_TIMER_SECONDS
      ) {
        throw new RangeError("Pick time remaining must be between 0 and 12 seconds.");
      }
      return total + pick.secondsRemaining;
    }, 0);
  const roundPoints = result.winner === "player" ? POINTS_PER_ROUND_WIN : 0;
  const perfectRoundPoints = playerWins === 3 ? POINTS_PER_PERFECT_ROUND : 0;
  const maxPickTime = 3 * PICK_TIMER_SECONDS;
  const timeBonus = Math.floor((Math.min(playerSeconds, maxPickTime) / maxPickTime) * 50);

  return {
    duelPoints,
    roundPoints,
    perfectRoundPoints,
    timeBonus,
    total: duelPoints + roundPoints + perfectRoundPoints + timeBonus,
  };
}