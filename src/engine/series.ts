import { getHero, type HeroId } from "./heroes";
import { getAvailableHeroes, type HeroPick } from "./lockout";
import { randomIndex } from "./rng";
import { resolveRound, type RoundResult } from "./round";
import {
  PICK_TIMER_SECONDS,
  POINTS_PER_SERIES_WIN,
  scoreRound,
  type RoundScore,
  type ScoringPick,
} from "./scoring";
import { opponentOf, type Side, type SideWins } from "./types";

export const PICKS_PER_SIDE = 3;
export const PICKS_PER_ROUND = PICKS_PER_SIDE * 2;

export type SeriesPhase = "drafting" | "round-result" | "series-result";

export interface DraftPick extends HeroPick {
  readonly slot: number;
  readonly autoPicked: boolean;
  readonly secondsRemaining: number;
}

export interface CompletedRound {
  readonly roundNumber: number;
  readonly starter: Side;
  readonly picks: readonly DraftPick[];
  readonly result: RoundResult;
  readonly scoreAwarded: number;
  readonly scoreBreakdown: RoundScore;
}

export interface SeriesState {
  readonly seed: number;
  readonly phase: SeriesPhase;
  readonly picks: readonly DraftPick[];
  readonly rounds: readonly CompletedRound[];
  readonly wins: SideWins;
  readonly score: number;
}

export type SeriesAction =
  | { readonly type: "pick"; readonly heroId: HeroId; readonly secondsRemaining?: number }
  | { readonly type: "timeout" }
  | { readonly type: "continue" };

export class InvalidActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidActionError";
  }
}

export function createSeries(seed: number): SeriesState {
  if (!Number.isSafeInteger(seed)) {
    throw new RangeError("The series seed must be a safe integer.");
  }

  return {
    seed: seed >>> 0,
    phase: "drafting",
    picks: [],
    rounds: [],
    wins: { player: 0, coach: 0 },
    score: 0,
  };
}

export function getRoundStarter(roundNumber: number): Side {
  if (!Number.isInteger(roundNumber) || roundNumber < 1 || roundNumber > 3) {
    throw new RangeError("A best-of-three series only has rounds 1 through 3.");
  }
  return roundNumber % 2 === 1 ? "player" : "coach";
}

export function getCurrentDrafter(state: SeriesState): Side {
  if (state.phase !== "drafting") {
    throw new InvalidActionError("There is no active drafter outside the draft phase.");
  }

  const starter = getRoundStarter(state.rounds.length + 1);
  return state.picks.length % 2 === 0 ? starter : opponentOf(starter);
}

export function getAvailableHeroesForSide(state: SeriesState, side: Side) {
  if (state.phase !== "drafting") {
    throw new InvalidActionError("Heroes can only be selected during a draft.");
  }
  const previousPicks = state.rounds.flatMap((round) => round.picks);
  return getAvailableHeroes(side, previousPicks, state.picks);
}

export function applySeriesAction(state: SeriesState, action: SeriesAction): SeriesState {
  switch (action.type) {
    case "pick":
      return pickHero(state, action.heroId, action.secondsRemaining, false, state.seed);
    case "timeout":
      return autoPick(state);
    case "continue":
      if (state.phase !== "round-result") {
        throw new InvalidActionError("The next round can only start from a round result.");
      }
      return { ...state, phase: "drafting", picks: [] };
    default: {
      const unreachableAction: never = action;
      throw new InvalidActionError(`Unsupported action: ${String(unreachableAction)}`);
    }
  }
}

function autoPick(state: SeriesState): SeriesState {
  if (state.phase !== "drafting") {
    throw new InvalidActionError("A timeout can only be applied during a draft.");
  }
  const side = getCurrentDrafter(state);
  const available = getAvailableHeroesForSide(state, side);
  if (available.length === 0) {
    throw new InvalidActionError("No heroes remain available for the timed-out pick.");
  }
  const random = randomIndex(state.seed, available.length);
  const selected = available[random.index];
  if (!selected) {
    throw new InvalidActionError("The seeded random choice did not select an available hero.");
  }
  return pickHero(state, selected.id, 0, true, random.nextSeed);
}

function pickHero(
  state: SeriesState,
  heroId: HeroId,
  secondsRemaining: number | undefined,
  autoPicked: boolean,
  nextSeed: number,
): SeriesState {
  if (state.phase !== "drafting") {
    throw new InvalidActionError("Heroes can only be picked during a draft.");
  }
  const time = secondsRemaining ?? PICK_TIMER_SECONDS;
  if (!Number.isFinite(time) || time < 0 || time > PICK_TIMER_SECONDS) {
    throw new InvalidActionError("Pick time remaining must be between 0 and 12 seconds.");
  }
  const side = getCurrentDrafter(state);
  const available = getAvailableHeroesForSide(state, side);
  if (!available.some((hero) => hero.id === heroId)) {
    throw new InvalidActionError(`Hero ${heroId} is unavailable for ${side}.`);
  }

  const picks: readonly DraftPick[] = [
    ...state.picks,
    {
      side,
      heroId,
      slot: Math.floor(state.picks.length / 2),
      autoPicked,
      secondsRemaining: time,
    },
  ];
  if (picks.length < PICKS_PER_ROUND) {
    return { ...state, picks, seed: nextSeed };
  }
  return finishRound(state, picks, nextSeed);
}

function finishRound(
  state: SeriesState,
  picks: readonly DraftPick[],
  seed: number,
): SeriesState {
  const starter = getRoundStarter(state.rounds.length + 1);
  const playerTeam = picks.filter((pick) => pick.side === "player").map((pick) => getHero(pick.heroId));
  const coachTeam = picks.filter((pick) => pick.side === "coach").map((pick) => getHero(pick.heroId));
  const result = resolveRound(playerTeam, coachTeam, starter);
  const scoreBreakdown = scoreRound(result, picks satisfies readonly ScoringPick[]);
  const wins: SideWins = {
    ...state.wins,
    [result.winner]: state.wins[result.winner] + 1,
  };
  const seriesWon = wins.player === 2 || wins.coach === 2;
  const scoreAwarded =
    scoreBreakdown.total + (wins.player === 2 ? POINTS_PER_SERIES_WIN : 0);
  const completedRound: CompletedRound = {
    roundNumber: state.rounds.length + 1,
    starter,
    picks,
    result,
    scoreAwarded,
    scoreBreakdown,
  };

  return {
    ...state,
    seed,
    phase: seriesWon ? "series-result" : "round-result",
    picks,
    rounds: [...state.rounds, completedRound],
    wins,
    score: state.score + scoreAwarded,
  };
}