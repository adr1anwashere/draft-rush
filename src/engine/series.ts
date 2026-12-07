import { getHero, type HeroId } from "./heroes";
import { getAvailableHeroes, type HeroPick } from "./lockout";
import { nextRandom, randomIndex } from "./rng";
import { resolveRound, type RoundResult } from "./round";
import {
  getPickTimerSeconds,
  POINTS_PER_SERIES_WIN,
  scoreRound,
  type RoundScore,
  type ScoringPick,
} from "./scoring";
import { opponentOf, type Side, type SideWins } from "./types";

export const PICKS_PER_SIDE = 3;
export const PICKS_PER_ROUND = PICKS_PER_SIDE * 2;
export const DRAFT_ORDER_IDS = [
  "alternating",
  "starter-counter",
  "balanced-counter",
  "starter-counter-slot1",
  "starter-counter-slot2",
  "random-slot-openers",
  "rotating-counter",
] as const;

export type DraftOrderId = (typeof DRAFT_ORDER_IDS)[number];

type DraftTurn = "starter" | "other";
type StaticDraftOrderId = Exclude<DraftOrderId, "random-slot-openers" | "rotating-counter">;

const DRAFT_TURN_ORDERS: Record<StaticDraftOrderId, readonly DraftTurn[]> = {
  alternating: ["starter", "other", "starter", "other", "starter", "other"],
  "starter-counter": ["starter", "other", "other", "starter", "other", "starter"],
  "balanced-counter": ["starter", "other", "starter", "other", "other", "starter"],
  "starter-counter-slot1": ["other", "starter", "starter", "other", "starter", "other"],
  "starter-counter-slot2": ["starter", "other", "other", "starter", "starter", "other"],
};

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
  readonly draftSeed: number;
  readonly draftOrder: DraftOrderId;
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

export function createSeries(
  seed: number,
  draftOrder: DraftOrderId = "rotating-counter",
): SeriesState {
  if (!Number.isSafeInteger(seed)) {
    throw new RangeError("The series seed must be a safe integer.");
  }

  return {
    seed: seed >>> 0,
    draftSeed: seed >>> 0,
    draftOrder,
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

export function getRoundFirstDrafter(state: SeriesState, roundNumber: number): Side {
  const starter = getRoundStarter(roundNumber);
  const opener = getDraftTurnOrder(state, roundNumber)[0];
  if (!opener) {
    throw new InvalidActionError("The round draft order has no opening pick.");
  }
  return opener === "starter" ? starter : opponentOf(starter);
}

export function getCurrentDrafter(state: SeriesState): Side {
  if (state.phase !== "drafting") {
    throw new InvalidActionError("There is no active drafter outside the draft phase.");
  }

  const starter = getRoundStarter(state.rounds.length + 1);
  const turnOrder = getDraftTurnOrder(state);
  const turn = turnOrder[state.picks.length];
  if (!turn) {
    throw new InvalidActionError("The round draft order has no remaining picks.");
  }
  return turn === "starter" ? starter : opponentOf(starter);
}

function getDraftTurnOrder(
  state: SeriesState,
  roundNumber = state.rounds.length + 1,
): readonly DraftTurn[] {
  if (state.draftOrder === "rotating-counter") {
    const rotationSeed = (state.draftSeed ^ Math.imul(roundNumber, 0x9e3779b1)) >>> 0;
    const counterSlot = 1 + Math.floor(nextRandom(rotationSeed).value * 2);
    const turns: DraftTurn[] = [];
    for (let slot = 0; slot < PICKS_PER_SIDE; slot += 1) {
      const opener: DraftTurn = slot === counterSlot ? "other" : "starter";
      turns.push(opener, opener === "starter" ? "other" : "starter");
    }
    return turns;
  }

  if (state.draftOrder !== "random-slot-openers") {
    return DRAFT_TURN_ORDERS[state.draftOrder];
  }

  const turns: DraftTurn[] = [];
  for (let slot = 0; slot < PICKS_PER_SIDE; slot += 1) {
    const slotSeed =
      (state.draftSeed ^ Math.imul(roundNumber, 0x9e3779b1) ^ Math.imul(slot + 1, 0x85ebca6b)) >>>
      0;
    const opener: DraftTurn = nextRandom(slotSeed).value < 0.5 ? "starter" : "other";
    turns.push(opener, opener === "starter" ? "other" : "starter");
  }
  return turns;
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
  const pickTimerSeconds = getPickTimerSeconds(state.rounds.length + 1);
  const time = secondsRemaining ?? pickTimerSeconds;
  if (!Number.isFinite(time) || time < 0 || time > pickTimerSeconds) {
    throw new InvalidActionError(
      `Pick time remaining must be between 0 and ${pickTimerSeconds} seconds.`,
    );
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
      slot: state.picks.filter((pick) => pick.side === side).length,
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
  const scoreBreakdown = scoreRound(
    result,
    picks satisfies readonly ScoringPick[],
    state.rounds.length + 1,
  );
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