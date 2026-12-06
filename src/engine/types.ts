export const SIDES = ["player", "coach"] as const;

export type Side = (typeof SIDES)[number];

export interface SideWins {
  readonly player: number;
  readonly coach: number;
}

export function opponentOf(side: Side): Side {
  return side === "player" ? "coach" : "player";
}