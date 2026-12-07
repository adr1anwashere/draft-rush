import { AI_POLICIES } from "../ai";
import {
  applySeriesAction,
  createSeries,
  getCurrentDrafter,
  InvalidActionError,
  type SeriesState,
} from "../engine/series";
import type { HeroId } from "../engine/heroes";
import { getPickTimerSeconds } from "../engine/scoring";

export interface PlaytestSession {
  readonly series: SeriesState;
  readonly coachSeed: number;
}

export function startPlaytestSession(seed: number): PlaytestSession {
  const series = createSeries(seed);
  return advanceCoachTurns({
    series,
    coachSeed: (series.seed ^ 0x9e3779b9) >>> 0,
  });
}

export function pickPlaytestHero(
  session: PlaytestSession,
  heroId: HeroId,
  secondsRemaining = getPickTimerSeconds(session.series.rounds.length + 1),
): PlaytestSession {
  if (
    session.series.phase !== "drafting" ||
    getCurrentDrafter(session.series) !== "player"
  ) {
    throw new InvalidActionError("The human can only pick during the player's turn.");
  }

  return advanceCoachTurns({
    ...session,
    series: applySeriesAction(session.series, {
      type: "pick",
      heroId,
      secondsRemaining,
    }),
  });
}

export function timeoutPlaytestPick(session: PlaytestSession): PlaytestSession {
  if (
    session.series.phase !== "drafting" ||
    getCurrentDrafter(session.series) !== "player"
  ) {
    throw new InvalidActionError("The human can only time out during the player's turn.");
  }

  return advanceCoachTurns({
    ...session,
    series: applySeriesAction(session.series, { type: "timeout" }),
  });
}

export function continuePlaytestRound(session: PlaytestSession): PlaytestSession {
  return advanceCoachTurns({
    ...session,
    series: applySeriesAction(session.series, { type: "continue" }),
  });
}

function advanceCoachTurns(session: PlaytestSession): PlaytestSession {
  let series = session.series;
  let coachSeed = session.coachSeed;

  while (series.phase === "drafting" && getCurrentDrafter(series) === "coach") {
    const decision = AI_POLICIES.normal(series, "coach", coachSeed);
    coachSeed = decision.nextSeed;
    series = applySeriesAction(series, {
      type: "pick",
      heroId: decision.heroId,
    });
  }

  return { series, coachSeed };
}