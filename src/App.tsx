import { useState } from "react";
import { HEROES, getHero } from "./engine/heroes";
import type { DuelWinner } from "./engine/duel";
import {
  getAvailableHeroesForSide,
  getCurrentDrafter,
  type CompletedRound,
} from "./engine/series";
import type { Side } from "./engine/types";
import { APP_TITLE, PLAYTEST_COPY } from "./content/strings";
import {
  continuePlaytestRound,
  pickPlaytestHero,
  startPlaytestSession,
} from "./playtest/session";

const FIRST_SEED = 20261206;

function sideLabel(side: Side): string {
  return side === "player" ? PLAYTEST_COPY.player : PLAYTEST_COPY.coach;
}

function duelWinnerLabel(winner: DuelWinner): string {
  return winner === "even" ? PLAYTEST_COPY.even : sideLabel(winner);
}

function roundResultLabel(round: CompletedRound): string {
  return `${PLAYTEST_COPY.round} ${round.roundNumber}: ${sideLabel(round.result.winner)} ${PLAYTEST_COPY.winsRound}`;
}

export function App() {
  const [session, setSession] = useState(() => startPlaytestSession(FIRST_SEED));
  const { series } = session;
  const isPlayerTurn =
    series.phase === "drafting" && getCurrentDrafter(series) === "player";
  const availableHeroes = isPlayerTurn
    ? getAvailableHeroesForSide(series, "player")
    : [];
  const availableHeroIds = new Set(availableHeroes.map((hero) => hero.id));
  const previouslyUsedHeroes = new Set(
    series.rounds.flatMap((round) =>
      round.picks
        .filter((pick) => pick.side === "player")
        .map((pick) => pick.heroId),
    ),
  );
  const pickedThisRound = new Set(series.picks.map((pick) => pick.heroId));
  const roundNumber = series.rounds.length + 1;

  function startFreshSeries() {
    setSession((current) =>
      startPlaytestSession((current.series.seed + 1) >>> 0),
    );
  }

  function chooseHero(heroId: (typeof HEROES)[number]["id"]) {
    setSession((current) => pickPlaytestHero(current, heroId));
  }

  function continueRound() {
    setSession((current) => continuePlaytestRound(current));
  }

  return (
    <main className="playtest">
      <header className="playtest-header">
        <p className="eyebrow">{PLAYTEST_COPY.eyebrow}</p>
        <h1>{APP_TITLE}</h1>
        <p>{PLAYTEST_COPY.introduction}</p>
        <p>{PLAYTEST_COPY.instructions}</p>
        <div className="series-controls">
          <p>
            {PLAYTEST_COPY.seed}: <code>{series.seed}</code>
          </p>
          <button type="button" onClick={startFreshSeries}>
            {PLAYTEST_COPY.newSeries}
          </button>
        </div>
      </header>

      <section className="series-panel" aria-label={PLAYTEST_COPY.seriesScore}>
        <div className="series-summary">
          <p>
            {PLAYTEST_COPY.round} {Math.min(roundNumber, 3)}
          </p>
          <p>
            {PLAYTEST_COPY.player} {series.wins.player} — {PLAYTEST_COPY.coach}{" "}
            {series.wins.coach}
          </p>
          <p>
            {PLAYTEST_COPY.score}: {series.score}
          </p>
        </div>

        <p className="turn-status" aria-live="polite">
          {series.phase === "series-result"
            ? series.wins.player > series.wins.coach
              ? PLAYTEST_COPY.playerWins
              : PLAYTEST_COPY.coachWins
            : series.phase === "round-result"
              ? PLAYTEST_COPY.roundResult
              : isPlayerTurn
                ? PLAYTEST_COPY.yourTurn
                : PLAYTEST_COPY.coachTurn}
        </p>

        {series.phase === "series-result" && (
          <h2 className="result-heading">{PLAYTEST_COPY.seriesResult}</h2>
        )}

        {series.phase === "round-result" && (
          <button type="button" onClick={continueRound}>
            {PLAYTEST_COPY.continue} {roundNumber}
          </button>
        )}
      </section>

      <section className="draft-panel" aria-label={PLAYTEST_COPY.currentPicks}>
        <div className="panel-heading">
          <h2>{PLAYTEST_COPY.currentPicks}</h2>
          {series.phase === "drafting" && (
            <p>
              {PLAYTEST_COPY.round} {roundNumber}
            </p>
          )}
        </div>

        {series.picks.length === 0 ? (
          <p className="muted-copy">{PLAYTEST_COPY.noPicks}</p>
        ) : (
          <ol className="pick-list">
            {series.picks.map((pick, index) => (
              <li key={`${pick.side}-${pick.slot}-${pick.heroId}-${index}`}>
                {PLAYTEST_COPY.duel} {pick.slot + 1}: {sideLabel(pick.side)} —{" "}
                {getHero(pick.heroId).name}
              </li>
            ))}
          </ol>
        )}

        <div className="hero-grid">
          {HEROES.map((hero) => {
            const isAvailable = availableHeroIds.has(hero.id);
            const lockStatus = previouslyUsedHeroes.has(hero.id)
              ? PLAYTEST_COPY.usedEarlier
              : pickedThisRound.has(hero.id)
                ? PLAYTEST_COPY.pickedThisRound
                : isAvailable
                  ? PLAYTEST_COPY.available
                  : series.phase === "drafting"
                    ? PLAYTEST_COPY.unavailable
                    : PLAYTEST_COPY.noActiveDraft;

            return (
              <button
                aria-label={`${hero.name}, ${hero.role}, ${lockStatus}`}
                className="hero-choice"
                disabled={!isPlayerTurn || !isAvailable}
                key={hero.id}
                onClick={() => chooseHero(hero.id)}
                style={{ borderColor: hero.color }}
                type="button"
              >
                <span className="hero-name">{hero.name}</span>
                <span>{hero.role}</span>
                <span>{hero.shape}</span>
                <span className="hero-status">{lockStatus}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounds-panel" aria-label={PLAYTEST_COPY.completedRounds}>
        <h2>{PLAYTEST_COPY.completedRounds}</h2>
        {series.rounds.length === 0 ? (
          <p className="muted-copy">{PLAYTEST_COPY.noRounds}</p>
        ) : (
          <ol className="round-list">
            {series.rounds.map((round) => (
              <li className="round-card" key={round.roundNumber}>
                <h3>{roundResultLabel(round)}</h3>
                <p>
                  {PLAYTEST_COPY.starter}: {sideLabel(round.starter)} ·{" "}
                  {PLAYTEST_COPY.scoreAwarded}: {round.scoreAwarded}
                </p>
                <ol className="duel-list">
                  {round.result.duels.map((duel, index) => (
                    <li key={`${round.roundNumber}-${index}`}>
                      {PLAYTEST_COPY.duel} {index + 1}: {duel.player.name} {PLAYTEST_COPY.versus}{" "}
                      {duel.coach.name} — {duelWinnerLabel(duel.winner)} (
                      {duel.playerScore}–{duel.coachScore})
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        )}
      </section>

      <footer className="playtest-footer">
        <p>{PLAYTEST_COPY.timerNote}</p>
        <p>{PLAYTEST_COPY.localNote}</p>
      </footer>
    </main>
  );
}