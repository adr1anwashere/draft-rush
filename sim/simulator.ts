import { AI_POLICIES } from "../src/ai";
import { POLICY_IDS, type PolicyId } from "../src/ai/types";
import { HEROES, type HeroId } from "../src/engine/heroes";
import {
  applySeriesAction,
  createSeries,
  type DraftOrderId,
  getCurrentDrafter,
  type CompletedRound,
} from "../src/engine/series";
import type { Side } from "../src/engine/types";

interface MutableHeroStats {
  picks: number;
  wins: number;
}

export interface HeroBalanceStats {
  readonly id: HeroId;
  readonly name: string;
  readonly picks: number;
  readonly pickRate: number;
  readonly winRate: number;
}

export interface PairingStats {
  readonly playerPolicy: PolicyId;
  readonly coachPolicy: PolicyId;
  readonly playerWins: number;
  readonly coachWins: number;
  readonly playerWinRate: number;
}

export interface SimulationReport {
  readonly seed: number;
  readonly seriesPerPairing: number;
  readonly draftOrder: DraftOrderId;
  readonly totalSeries: number;
  readonly totalRounds: number;
  readonly averageRounds: number;
  readonly starterWinRate: number;
  readonly nonStarterWinRate: number;
  readonly starterAdvantage: number;
  readonly pairings: readonly PairingStats[];
  readonly heroes: readonly HeroBalanceStats[];
}

function addHeroResult(
  stats: Record<HeroId, MutableHeroStats>,
  heroId: HeroId,
  result: "win" | "loss" | "even",
): void {
  const heroStats = stats[heroId];
  heroStats.picks += 1;
  if (result === "win") {
    heroStats.wins += 1;
  } else if (result === "even") {
    heroStats.wins += 0.5;
  }
}

function recordRound(
  round: CompletedRound,
  stats: Record<HeroId, MutableHeroStats>,
): { readonly starterWon: boolean } {
  for (const duel of round.result.duels) {
    if (duel.winner === "player") {
      addHeroResult(stats, duel.player.id, "win");
      addHeroResult(stats, duel.coach.id, "loss");
    } else if (duel.winner === "coach") {
      addHeroResult(stats, duel.player.id, "loss");
      addHeroResult(stats, duel.coach.id, "win");
    } else {
      addHeroResult(stats, duel.player.id, "even");
      addHeroResult(stats, duel.coach.id, "even");
    }
  }

  return { starterWon: round.result.winner === round.starter };
}

function seriesSeed(rootSeed: number, pairingIndex: number, seriesIndex: number): number {
  return (
    (rootSeed >>> 0) +
    Math.imul(pairingIndex + 1, 0x9e3779b1) +
    Math.imul(seriesIndex + 1, 0x85ebca6b)
  ) >>> 0;
}

function playSeries(
  seed: number,
  playerPolicy: PolicyId,
  coachPolicy: PolicyId,
  draftOrder: DraftOrderId,
  stats: Record<HeroId, MutableHeroStats>,
): {
  readonly rounds: number;
  readonly playerWon: boolean;
  readonly starterWins: number;
  readonly nonStarterWins: number;
} {
  let state = createSeries(seed, draftOrder);
  const policySeeds: Record<Side, number> = {
    player: seed,
    coach: (seed ^ 0x9e3779b9) >>> 0,
  };
  let recordedRounds = 0;
  let starterWins = 0;
  let nonStarterWins = 0;

  while (state.phase !== "series-result") {
    if (state.phase === "round-result") {
      state = applySeriesAction(state, { type: "continue" });
      continue;
    }

    const side = getCurrentDrafter(state);
    const policy = side === "player" ? playerPolicy : coachPolicy;
    const decision = AI_POLICIES[policy](state, side, policySeeds[side]);
    policySeeds[side] = decision.nextSeed;
    state = applySeriesAction(state, {
      type: "pick",
      heroId: decision.heroId,
    });

    if (state.rounds.length > recordedRounds) {
      const round = state.rounds[state.rounds.length - 1];
      if (!round) {
        throw new Error("A completed round was missing from the series state.");
      }
      if (recordRound(round, stats).starterWon) {
        starterWins += 1;
      } else {
        nonStarterWins += 1;
      }
      recordedRounds = state.rounds.length;
    }
  }

  return {
    rounds: state.rounds.length,
    playerWon: state.wins.player > state.wins.coach,
    starterWins,
    nonStarterWins,
  };
}

export function runSimulation(
  seed: number,
  seriesPerPairing = 10_000,
  draftOrder: DraftOrderId = "rotating-counter",
): SimulationReport {
  if (!Number.isSafeInteger(seed)) {
    throw new RangeError("The simulation seed must be a safe integer.");
  }
  if (!Number.isSafeInteger(seriesPerPairing) || seriesPerPairing < 1) {
    throw new RangeError("Series per pairing must be a positive safe integer.");
  }

  const heroStats = {} as Record<HeroId, MutableHeroStats>;
  for (const hero of HEROES) {
    heroStats[hero.id] = { picks: 0, wins: 0 };
  }

  const pairings: PairingStats[] = [];
  let totalSeries = 0;
  let totalRounds = 0;
  let starterWins = 0;
  let nonStarterWins = 0;
  let pairingIndex = 0;

  for (const playerPolicy of POLICY_IDS) {
    for (const coachPolicy of POLICY_IDS) {
      let playerWins = 0;
      let coachWins = 0;

      for (let seriesIndex = 0; seriesIndex < seriesPerPairing; seriesIndex += 1) {
        const result = playSeries(
          seriesSeed(seed, pairingIndex, seriesIndex),
          playerPolicy,
          coachPolicy,
          draftOrder,
          heroStats,
        );
        totalSeries += 1;
        totalRounds += result.rounds;
        starterWins += result.starterWins;
        nonStarterWins += result.nonStarterWins;
        if (result.playerWon) {
          playerWins += 1;
        } else {
          coachWins += 1;
        }
      }

      pairings.push({
        playerPolicy,
        coachPolicy,
        playerWins,
        coachWins,
        playerWinRate: playerWins / seriesPerPairing,
      });
      pairingIndex += 1;
    }
  }

  const totalPicks = Object.values(heroStats).reduce(
    (total, hero) => total + hero.picks,
    0,
  );
  const heroes = HEROES.map((hero) => {
    const stats = heroStats[hero.id];
    return {
      id: hero.id,
      name: hero.name,
      picks: stats.picks,
      pickRate: totalPicks === 0 ? 0 : stats.picks / totalPicks,
      winRate: stats.picks === 0 ? 0 : stats.wins / stats.picks,
    };
  });
  const totalRoundsPlayed = starterWins + nonStarterWins;
  const starterWinRate = totalRoundsPlayed === 0 ? 0 : starterWins / totalRoundsPlayed;
  const nonStarterWinRate =
    totalRoundsPlayed === 0 ? 0 : nonStarterWins / totalRoundsPlayed;

  return {
    seed: seed >>> 0,
    seriesPerPairing,
    draftOrder,
    totalSeries,
    totalRounds,
    averageRounds: totalSeries === 0 ? 0 : totalRounds / totalSeries,
    starterWinRate,
    nonStarterWinRate,
    starterAdvantage: starterWinRate - nonStarterWinRate,
    pairings,
    heroes,
  };
}