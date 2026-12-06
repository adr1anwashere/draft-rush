export const ATTRACT_IDLE_MS = 30_000;
export const ACTIVE_GAME_IDLE_MS = 45_000;

export type InactivityAction = "attract" | "reset-game" | null;

export function getInactivityAction(
  idleMilliseconds: number,
  isActiveGame: boolean,
): InactivityAction {
  if (!Number.isFinite(idleMilliseconds) || idleMilliseconds < 0) {
    return null;
  }
  if (isActiveGame) {
    return idleMilliseconds >= ACTIVE_GAME_IDLE_MS ? "reset-game" : null;
  }
  return idleMilliseconds >= ATTRACT_IDLE_MS ? "attract" : null;
}