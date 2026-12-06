import { useEffect, useRef, useState } from "react";
import { APP_TITLE, GAME_COPY } from "./content/strings";
import { getHero, type HeroId } from "./engine/heroes";
import { getCurrentDrafter } from "./engine/series";
import { PICK_TIMER_SECONDS } from "./engine/scoring";
import type { Side } from "./engine/types";
import {
  continuePlaytestRound,
  pickPlaytestHero,
  startPlaytestSession,
  timeoutPlaytestPick,
} from "./playtest/session";
import {
  DraftScreen,
  ReadyScreen,
  RoundResultScreen,
  SeriesResultScreen,
} from "./ui/GameScreens";
import { RoundPips } from "./ui/GameComponents";

const FIRST_SEED = 20261206;

export function App() {
  const gameShellRef = useRef<HTMLElement | null>(null);
  const [session, setSession] = useState(() => startPlaytestSession(FIRST_SEED));
  const [isStarted, setIsStarted] = useState(false);
  const [selectedHeroId, setSelectedHeroId] = useState<HeroId | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [error, setError] = useState("");
  const [timer, setTimer] = useState({ turnKey: "0-0", seconds: PICK_TIMER_SECONDS });
  const { series } = session;
  const activeSide: Side =
    series.phase === "drafting" ? getCurrentDrafter(series) : "player";
  const isPlayerTurn =
    isStarted && series.phase === "drafting" && activeSide === "player";
  const turnKey = `${series.rounds.length}-${series.picks.length}`;
  const remainingSeconds =
    timer.turnKey === turnKey ? timer.seconds : PICK_TIMER_SECONDS;
  const roundNumber =
    series.phase === "drafting"
      ? series.rounds.length + 1
      : (series.rounds.at(-1)?.roundNumber ?? 1);
  const latestRound = series.rounds.at(-1);

  useEffect(() => {
    gameShellRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [series.phase]);

  useEffect(() => {
    if (!isPlayerTurn) {
      return;
    }

    if (timer.turnKey !== turnKey) {
      setTimer({ turnKey, seconds: PICK_TIMER_SECONDS });
      return;
    }

    if (timer.seconds === 0) {
      try {
        const timedOutSession = timeoutPlaytestPick(session);
        const timedOutPick = timedOutSession.series.picks[series.picks.length];
        setSession(timedOutSession);
        setSelectedHeroId(null);
        setAnnouncement(
          GAME_COPY.timeoutAnnouncement(
            timedOutPick ? getHero(timedOutPick.heroId).name : GAME_COPY.player,
          ),
        );
      } catch {
        setError(GAME_COPY.continueError);
      }
      return;
    }

    const timerId = window.setTimeout(
      () =>
        setTimer((current) =>
          current.turnKey === turnKey
            ? { ...current, seconds: current.seconds - 1 }
            : current,
        ),
      1000,
    );
    return () => window.clearTimeout(timerId);
  }, [isPlayerTurn, series.picks.length, session, timer, turnKey]);

  function startGame() {
    setTimer({ turnKey, seconds: PICK_TIMER_SECONDS });
    setIsStarted(true);
  }

  function startFreshSeries() {
    const newSession = startPlaytestSession((series.draftSeed + 1) >>> 0);
    setSession(newSession);
    setIsStarted(false);
    setTimer({
      turnKey: `${newSession.series.rounds.length}-${newSession.series.picks.length}`,
      seconds: PICK_TIMER_SECONDS,
    });
    setSelectedHeroId(null);
    setAnnouncement("");
    setError("");
    gameShellRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }

  function chooseHero(heroId: HeroId) {
    setSelectedHeroId(heroId);
  }

  function lockInPick() {
    if (!selectedHeroId) {
      return;
    }

    try {
      setSession(pickPlaytestHero(session, selectedHeroId, remainingSeconds));
      setSelectedHeroId(null);
      setAnnouncement("");
      setError("");
    } catch {
      setError(GAME_COPY.continueError);
    }
  }

  function continueRound() {
    try {
      setSession(continuePlaytestRound(session));
      setSelectedHeroId(null);
      setAnnouncement("");
      setError("");
    } catch {
      setError(GAME_COPY.continueError);
    }
  }

  return (
    <main className={`game-shell${isStarted ? "" : " is-ready"}`} ref={gameShellRef}>
      <div aria-hidden="true" className="arena-grid" />
      <header className="game-header">
        <div className="brand-block">
          <p className="eyebrow">{GAME_COPY.eyebrow}</p>
          <h1>{APP_TITLE}</h1>
          <p>{GAME_COPY.introduction}</p>
        </div>
        <div className="header-actions">
          <p className="seed-label">
            {GAME_COPY.seed} <code>{series.draftSeed}</code>
          </p>
          {isStarted && (
            <button className="button-secondary new-series-button" onClick={startFreshSeries} type="button">
              {GAME_COPY.newSeries}
            </button>
          )}
        </div>
      </header>

      {isStarted && (
        <section aria-label={GAME_COPY.seriesScore} className="score-bar">
          <p className="round-label">{GAME_COPY.roundLabel(roundNumber)}</p>
          <RoundPips rounds={series.rounds} />
          <p className="series-record">
            <span>{GAME_COPY.player}</span> {series.wins.player} — {series.wins.coach} <span>{GAME_COPY.coach}</span>
          </p>
          <p className="total-score">
            {GAME_COPY.score} <strong>{series.score}</strong>
          </p>
        </section>
      )}

      {error && <p aria-live="assertive" className="error-message" role="alert">{error}</p>}

      {!isStarted ? (
        <ReadyScreen onStartGame={startGame} />
      ) : series.phase === "drafting" ? (
        <DraftScreen
          activeSide={activeSide}
          announcement={announcement}
          isPlayerTurn={isPlayerTurn}
          onLockIn={lockInPick}
          onSelectHero={chooseHero}
          remainingSeconds={remainingSeconds}
          selectedHeroId={selectedHeroId}
          series={series}
        />
      ) : null}

      {isStarted && series.phase === "round-result" && latestRound && (
        <RoundResultScreen onContinue={continueRound} round={latestRound} />
      )}

      {isStarted && series.phase === "series-result" && latestRound && (
        <SeriesResultScreen onPlayAgain={startFreshSeries} series={series} finalRound={latestRound} />
      )}

      <footer className="privacy-note">{GAME_COPY.privacyNote}</footer>
    </main>
  );
}