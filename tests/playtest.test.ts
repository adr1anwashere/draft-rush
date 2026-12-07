import { describe, expect, it } from "vitest";
import { AI_POLICIES } from "../src/ai";
import { getInactivityAction } from "../src/booth/inactivity";
import {
  applySeriesAction,
  getAvailableHeroesForSide,
  getCurrentDrafter,
} from "../src/engine/series";
import { getPickTimerSeconds } from "../src/engine/scoring";
import {
  continuePlaytestRound,
  pickPlaytestHero,
  startPlaytestSession,
  timeoutPlaytestPick,
} from "../src/playtest/session";

describe("local playtest session", () => {
  it("runs a Normal coach turn after the player's selection", () => {
    const session = startPlaytestSession(20261206);
    const selected = getAvailableHeroesForSide(session.series, "player")[0];

    if (!selected) {
      throw new Error("The player should have an available opening pick.");
    }

    const coachSeed = session.coachSeed;
    const stateAfterPlayerPick = applySeriesAction(session.series, {
      type: "pick",
      heroId: selected.id,
    });
    const expectedPick = AI_POLICIES.normal(
      stateAfterPlayerPick,
      "coach",
      coachSeed,
    );
    const nextSession = pickPlaytestHero(session, selected.id);

    expect(session.series.picks).toHaveLength(0);
    expect(getCurrentDrafter(session.series)).toBe("player");
    expect(nextSession.series.picks[0]).toMatchObject({
      side: "player",
      heroId: selected.id,
      secondsRemaining: 15,
    });
    expect(nextSession.series.picks[1]).toMatchObject({
      side: "coach",
      heroId: expectedPick.heroId,
    });
    expect(getCurrentDrafter(nextSession.series)).toBe("player");
  });

  it("records the remaining pick time in the round score input", () => {
    const session = startPlaytestSession(20261206);
    const selected = getAvailableHeroesForSide(session.series, "player")[0];
    if (!selected) {
      throw new Error("The player should have an available opening pick.");
    }

    const nextSession = pickPlaytestHero(session, selected.id, 7);

    expect(nextSession.series.picks[0]?.secondsRemaining).toBe(7);
  });

  it("uses the engine's seeded auto-pick when the player's timer expires", () => {
    const session = startPlaytestSession(20261206);
    const nextSession = timeoutPlaytestPick(session);
    const autoPick = nextSession.series.picks[session.series.picks.length];

    expect(autoPick).toMatchObject({
      side: "player",
      autoPicked: true,
      secondsRemaining: 0,
    });
    expect(getCurrentDrafter(nextSession.series)).toBe("player");
    expect(nextSession.series.draftSeed).toBe(20261206);
    expect(nextSession.series.seed).not.toBe(nextSession.series.draftSeed);
  });

  it("completes a legal best-of-three with Normal turns and lockouts", () => {
    let session = startPlaytestSession(20261206);
    let steps = 0;

    while (session.series.phase !== "series-result" && steps < 40) {
      steps += 1;
      if (session.series.phase === "round-result") {
        session = continuePlaytestRound(session);
        continue;
      }

      expect(getCurrentDrafter(session.series)).toBe("player");
      const available = getAvailableHeroesForSide(session.series, "player");
      const selected = available[0];
      if (!selected) {
        throw new Error("The player should have an available hero during a draft.");
      }
      session = pickPlaytestHero(session, selected.id);
    }

    expect(session.series.phase).toBe("series-result");
    expect(session.series.rounds.length).toBeGreaterThanOrEqual(2);
    expect(session.series.rounds.length).toBeLessThanOrEqual(3);

    for (const round of session.series.rounds) {
      const duration = getPickTimerSeconds(round.roundNumber);
      expect(
        round.picks
          .filter((pick) => pick.side === "player")
          .map((pick) => pick.secondsRemaining),
      ).toEqual([duration, duration, duration]);
    }

    for (const side of ["player", "coach"] as const) {
      const sidePicks = session.series.rounds.flatMap((round) =>
        round.picks.filter((pick) => pick.side === side).map((pick) => pick.heroId),
      );
      expect(new Set(sidePicks).size).toBe(sidePicks.length);
    }
  });

  it("completes 50 consecutive seeded series with idle waits and timeout picks", () => {
    let completedSeries = 0;
    let timeoutPicks = 0;

    for (let seriesIndex = 0; seriesIndex < 50; seriesIndex += 1) {
      let session = startPlaytestSession(20261207 + seriesIndex);
      let playerTurns = 0;
      let steps = 0;

      while (session.series.phase !== "series-result" && steps < 40) {
        steps += 1;
        if (session.series.phase === "round-result") {
          session = continuePlaytestRound(session);
          continue;
        }

        expect(getCurrentDrafter(session.series)).toBe("player");
        const simulatedIdleMs = seriesIndex % 2 === 0 ? 5_000 : 11_000;
        expect(getInactivityAction(simulatedIdleMs, true)).toBeNull();

        if (seriesIndex % 5 === 0 && playerTurns === 0) {
          session = timeoutPlaytestPick(session);
          timeoutPicks += 1;
        } else {
          const selected = getAvailableHeroesForSide(session.series, "player")[0];
          if (!selected) {
            throw new Error("The player should have an available hero during a draft.");
          }
          session = pickPlaytestHero(
            session,
            selected.id,
            getPickTimerSeconds(session.series.rounds.length + 1) - 1,
          );
        }
        playerTurns += 1;
      }

      expect(session.series.phase).toBe("series-result");
      expect(session.series.rounds.length).toBeGreaterThanOrEqual(2);
      expect(session.series.rounds.length).toBeLessThanOrEqual(3);

      for (const side of ["player", "coach"] as const) {
        const sidePicks = session.series.rounds.flatMap((round) =>
          round.picks.filter((pick) => pick.side === side).map((pick) => pick.heroId),
        );
        expect(new Set(sidePicks).size).toBe(sidePicks.length);
      }
      completedSeries += 1;
    }

    expect(completedSeries).toBe(50);
    expect(timeoutPicks).toBe(10);
  });

  it("rejects player picks when the Normal coach owns the turn", () => {
    const session = startPlaytestSession(20261206);
    const playerPick = getAvailableHeroesForSide(session.series, "player")[0];
    if (!playerPick) {
      throw new Error("The player should have an available opening pick.");
    }
    const stateAfterPlayerPick = applySeriesAction(session.series, {
      type: "pick",
      heroId: playerPick.id,
    });
    const coachPick = getAvailableHeroesForSide(stateAfterPlayerPick, "coach")[0];
    if (!coachPick) {
      throw new Error("The coach should have an available response pick.");
    }

    expect(() =>
      pickPlaytestHero(
        { ...session, series: stateAfterPlayerPick },
        coachPick.id,
      ),
    ).toThrow(
      "The human can only pick during the player's turn.",
    );
  });
});