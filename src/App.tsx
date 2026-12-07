import { useEffect, useRef, useState } from "react";
import { GAME_COPY } from "./content/strings";
import { createGameSoundPlayer } from "./audio/synth";
import { getHero, type HeroId } from "./engine/heroes";
import { getCurrentDrafter } from "./engine/series";
import { getPickTimerSeconds } from "./engine/scoring";
import type { Side } from "./engine/types";
import {
  DEFAULT_MUTED,
  insertLeaderboardEntry,
  loadBoothData,
  qualifiesForLeaderboard,
  resetBoothStorage,
  saveLeaderboard,
  saveMutedPreference,
  validateInitials,
} from "./booth/leaderboard";
import { getInactivityAction } from "./booth/inactivity";
import {
  getFullscreenElement,
  supportsFullscreen,
  toggleDocumentFullscreen,
} from "./ui/fullscreen";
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
import {
  AttractScreen,
  HowToDialog,
  InitialsEntryPanel,
  LeaderboardScreen,
  OperatorLogo,
  OperatorResetDialog,
} from "./ui/BoothScreens";

const FIRST_SEED = 20261206;
type BoothScreen = "attract" | "ready" | "playing" | "leaderboard";

function isInteractiveTarget(target: EventTarget | null): boolean {
  return target instanceof Element &&
    target.closest("button, a, input, select, textarea, [contenteditable='true']") !== null;
}

export function App() {
  const gameShellRef = useRef<HTMLElement | null>(null);
  const lastActivityRef = useRef(Date.now());
  const timerTickRef = useRef<string | null>(null);
  const seriesSoundRef = useRef<string | null>(null);
  const [playGameSound] = useState(() => createGameSoundPlayer());
  const [session, setSession] = useState(() => startPlaytestSession(FIRST_SEED));
  const [boothData] = useState(() => loadBoothData());
  const [screen, setScreen] = useState<BoothScreen>("ready");
  const [leaderboard, setLeaderboard] = useState(boothData.leaderboard);
  const [storageAvailable, setStorageAvailable] = useState(boothData.storageAvailable);
  const [muted, setMuted] = useState(boothData.muted);
  const [initials, setInitials] = useState("");
  const [initialsError, setInitialsError] = useState("");
  const [boothMessage, setBoothMessage] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenAvailable, setFullscreenAvailable] = useState(false);
  const [isOperatorResetOpen, setIsOperatorResetOpen] = useState(false);
  const [isHowToOpen, setIsHowToOpen] = useState(false);
  const [selectedHeroId, setSelectedHeroId] = useState<HeroId | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [error, setError] = useState("");
  const [timer, setTimer] = useState({ turnKey: "0-0", seconds: getPickTimerSeconds(1) });
  const { series } = session;
  const isStarted = screen === "playing";
  const activeSide: Side =
    series.phase === "drafting" ? getCurrentDrafter(series) : "player";
  const isPlayerTurn =
    isStarted && series.phase === "drafting" && activeSide === "player";
  const turnKey = `${series.rounds.length}-${series.picks.length}`;
  const roundNumber =
    series.phase === "drafting"
      ? series.rounds.length + 1
      : (series.rounds.at(-1)?.roundNumber ?? 1);
  const remainingSeconds =
    timer.turnKey === turnKey ? timer.seconds : getPickTimerSeconds(roundNumber);
  const latestRound = series.rounds.at(-1);
  const canEnterScore =
    isStarted &&
    series.phase === "series-result" &&
    qualifiesForLeaderboard(series.score, leaderboard);
  const isActiveGame = isStarted && series.phase !== "series-result";

  useEffect(() => {
    gameShellRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [screen, series.phase]);

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const activeScreen = series.phase === "drafting"
      ? ".draft-screen"
      : series.phase === "round-result"
        ? ".result-screen"
        : ".series-result-screen";
    gameShellRef.current?.querySelector<HTMLElement>(activeScreen)?.focus();
  }, [screen, series.phase, series.picks.length]);

  useEffect(() => {
    function notePointerDown(event: PointerEvent) {
      lastActivityRef.current = Date.now();
      if (screen === "attract" && !isInteractiveTarget(event.target)) {
        setScreen("ready");
      }
    }

    function notePointerMove() {
      lastActivityRef.current = Date.now();
    }

    function handleKeyDown(event: KeyboardEvent) {
      lastActivityRef.current = Date.now();
      if (event.key === "Escape" && isOperatorResetOpen) {
        setIsOperatorResetOpen(false);
        return;
      }
      if (screen === "attract" && !isInteractiveTarget(event.target)) {
        setScreen("ready");
      }
    }

    window.addEventListener("pointerdown", notePointerDown);
    window.addEventListener("pointermove", notePointerMove);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", notePointerDown);
      window.removeEventListener("pointermove", notePointerMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOperatorResetOpen, screen]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const action = getInactivityAction(Date.now() - lastActivityRef.current, isActiveGame);
      if (action === "attract" && screen !== "attract") {
        const freshSession = startPlaytestSession((series.draftSeed + 1) >>> 0);
        setSession(freshSession);
        setScreen("attract");
        setIsHowToOpen(false);
        setSelectedHeroId(null);
        setInitials("");
        setInitialsError("");
        setAnnouncement("");
        setError("");
        setTimer({
          turnKey: `${freshSession.series.rounds.length}-${freshSession.series.picks.length}`,
          seconds: getPickTimerSeconds(1),
        });
        lastActivityRef.current = Date.now();
      } else if (action === "reset-game") {
        const freshSession = startPlaytestSession((series.draftSeed + 1) >>> 0);
        setSession(freshSession);
        setScreen("attract");
        setIsHowToOpen(false);
        setSelectedHeroId(null);
        setInitials("");
        setInitialsError("");
        setAnnouncement("");
        setError("");
        setTimer({
          turnKey: `${freshSession.series.rounds.length}-${freshSession.series.picks.length}`,
          seconds: getPickTimerSeconds(1),
        });
        lastActivityRef.current = Date.now();
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [isActiveGame, screen, series.draftSeed]);

  useEffect(() => {
    setFullscreenAvailable(supportsFullscreen(document));

    function updateFullscreenState() {
      setIsFullscreen(Boolean(getFullscreenElement(document)));
    }
    document.addEventListener("fullscreenchange", updateFullscreenState);
    document.addEventListener("webkitfullscreenchange", updateFullscreenState);
    return () => {
      document.removeEventListener("fullscreenchange", updateFullscreenState);
      document.removeEventListener("webkitfullscreenchange", updateFullscreenState);
    };
  }, []);

  useEffect(() => {
    if (!isPlayerTurn) {
      return;
    }

    if (timer.turnKey !== turnKey) {
      setTimer({ turnKey, seconds: getPickTimerSeconds(roundNumber) });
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

  useEffect(() => {
    if (!isPlayerTurn || remainingSeconds < 1 || remainingSeconds > 5) {
      return;
    }
    const tickKey = `${series.draftSeed}:${turnKey}:${remainingSeconds}`;
    if (timerTickRef.current === tickKey) {
      return;
    }
    timerTickRef.current = tickKey;
    playGameSound("timer-tick", muted);
  }, [isPlayerTurn, muted, playGameSound, remainingSeconds, series.draftSeed, turnKey]);

  useEffect(() => {
    if (!isStarted || series.phase !== "series-result") {
      return;
    }
    const resultKey = `${series.draftSeed}:${series.wins.player}:${series.wins.coach}`;
    if (seriesSoundRef.current === resultKey) {
      return;
    }
    seriesSoundRef.current = resultKey;
    playGameSound(series.wins.player > series.wins.coach ? "win" : "loss", muted);
  }, [
    isStarted,
    muted,
    playGameSound,
    series.draftSeed,
    series.phase,
    series.wins.coach,
    series.wins.player,
  ]);

  function startGame() {
    setIsHowToOpen(false);
    setTimer({ turnKey, seconds: getPickTimerSeconds(roundNumber) });
    setScreen("playing");
    setBoothMessage("");
  }

  function startFreshSeries() {
    const newSession = startPlaytestSession((series.draftSeed + 1) >>> 0);
    setSession(newSession);
    setScreen("ready");
    setIsHowToOpen(false);
    setTimer({
      turnKey: `${newSession.series.rounds.length}-${newSession.series.picks.length}`,
      seconds: getPickTimerSeconds(1),
    });
    setSelectedHeroId(null);
    setAnnouncement("");
    setError("");
    setInitials("");
    setInitialsError("");
    setBoothMessage("");
    lastActivityRef.current = Date.now();
    gameShellRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }

  function chooseHero(heroId: HeroId) {
    setSelectedHeroId(heroId);
    playGameSound("pick", muted);
  }

  function lockInPick() {
    if (!selectedHeroId) {
      return;
    }

    try {
      setSession(pickPlaytestHero(session, selectedHeroId, remainingSeconds));
      playGameSound("lock-in", muted);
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

  function saveScore() {
    const validation = validateInitials(initials);
    if (validation) {
      setInitialsError(
        validation === "blocked"
          ? GAME_COPY.initialsBlockedError
          : GAME_COPY.initialsFormatError,
      );
      return;
    }

    const nextLeaderboard = insertLeaderboardEntry(leaderboard, {
      initials: initials.trim().toUpperCase(),
      score: series.score,
      achievedAt: Date.now(),
    });
    const saved = saveLeaderboard(nextLeaderboard);
    setLeaderboard(nextLeaderboard);
    setStorageAvailable(saved);
    setInitialsError("");
    setBoothMessage(saved ? GAME_COPY.initialsSavedNotice : GAME_COPY.storageUnavailable);
    setScreen("leaderboard");
    lastActivityRef.current = Date.now();
  }

  function toggleMuted() {
    const nextMuted = !muted;
    const saved = saveMutedPreference(nextMuted);
    setMuted(nextMuted);
    setStorageAvailable(saved);
    if (!nextMuted) {
      playGameSound("pick", false);
    }
    if (!saved) {
      setBoothMessage(GAME_COPY.storageUnavailable);
    }
  }

  async function toggleFullscreen() {
    if (!supportsFullscreen(document)) {
      setBoothMessage(GAME_COPY.fullscreenUnavailable);
      return;
    }
    try {
      await toggleDocumentFullscreen(document);
      setBoothMessage("");
    } catch {
      setBoothMessage(GAME_COPY.fullscreenFailed);
    }
  }

  function confirmOperatorReset() {
    const cleared = resetBoothStorage();
    const freshSession = startPlaytestSession((series.draftSeed + 1) >>> 0);
    setSession(freshSession);
    setLeaderboard([]);
    setMuted(DEFAULT_MUTED);
    setStorageAvailable(cleared);
    setScreen("attract");
    setIsHowToOpen(false);
    setIsOperatorResetOpen(false);
    setSelectedHeroId(null);
    setInitials("");
    setInitialsError("");
    setBoothMessage(cleared ? "" : GAME_COPY.storageUnavailable);
    setTimer({
      turnKey: `${freshSession.series.rounds.length}-${freshSession.series.picks.length}`,
      seconds: getPickTimerSeconds(1),
    });
    lastActivityRef.current = Date.now();
  }

  return (
    <main
      className={`game-shell${isStarted ? "" : " is-ready"}`}
      ref={gameShellRef}
    >
      <div aria-hidden="true" className="arena-grid" />
      <header className="game-header">
        <div className="brand-block">
          <p className="eyebrow">{GAME_COPY.eyebrow}</p>
          <h1><OperatorLogo onLongPress={() => setIsOperatorResetOpen(true)} /></h1>
          <p>{GAME_COPY.introduction}</p>
        </div>
        <div className="header-actions">
          {screen !== "attract" && screen !== "leaderboard" && (
            <p className="seed-label">
              {GAME_COPY.seed} <code>{series.draftSeed}</code>
            </p>
          )}
          {isStarted && (
            <button className="button-secondary new-series-button" onClick={startFreshSeries} type="button">
              {GAME_COPY.newSeries}
            </button>
          )}
          {screen === "ready" && (
            <button className="button-secondary" onClick={() => setScreen("leaderboard")} type="button">
              {GAME_COPY.viewLeaderboard}
            </button>
          )}
          <button
            aria-pressed={muted}
            className="button-secondary booth-control"
            onClick={toggleMuted}
            type="button"
          >
            {muted ? GAME_COPY.soundMuted : GAME_COPY.soundUnmuted}
          </button>
          <button
            className="button-secondary booth-control"
            disabled={!fullscreenAvailable}
            onClick={() => void toggleFullscreen()}
            type="button"
          >
            {fullscreenAvailable
              ? isFullscreen ? GAME_COPY.exitFullscreen : GAME_COPY.fullscreen
              : GAME_COPY.fullscreenUnavailableLabel}
          </button>
        </div>
      </header>

      {(boothMessage || !storageAvailable) && (
        <p aria-live="polite" className="booth-status" role="status">
          {boothMessage || GAME_COPY.storageUnavailable}
        </p>
      )}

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

      {screen === "attract" ? (
        <AttractScreen
          entries={leaderboard}
          onBegin={() => {
            setScreen("ready");
            lastActivityRef.current = Date.now();
          }}
          onShowLeaderboard={() => setScreen("leaderboard")}
        />
      ) : screen === "ready" ? (
        <ReadyScreen onShowHowTo={() => setIsHowToOpen(true)} onStartGame={startGame} />
      ) : screen === "leaderboard" ? (
        <LeaderboardScreen entries={leaderboard} onReturnToReady={startFreshSeries} />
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
        <div className="postgame-stack">
          <SeriesResultScreen
            finalRound={latestRound}
            onPlayAgain={startFreshSeries}
            onViewLeaderboard={() => setScreen("leaderboard")}
            series={series}
          />
          {canEnterScore && (
            <InitialsEntryPanel
              error={initialsError}
              initials={initials}
              onChange={(value) => {
                setInitials(value);
                setInitialsError("");
              }}
              onSkip={() => setScreen("leaderboard")}
              onSubmit={saveScore}
              storageAvailable={storageAvailable}
            />
          )}
          {!canEnterScore && (
            <p className="score-entry-note">{GAME_COPY.scoreNotQualified}</p>
          )}
        </div>
      )}

      <footer className="privacy-note">
        <span>{GAME_COPY.privacyNote}</span>
        <span>{GAME_COPY.operatorHoldHint}</span>
      </footer>
      {isOperatorResetOpen && (
        <OperatorResetDialog
          onCancel={() => setIsOperatorResetOpen(false)}
          onConfirm={confirmOperatorReset}
        />
      )}
      {screen === "ready" && isHowToOpen && (
        <HowToDialog onClose={() => setIsHowToOpen(false)} onStartGame={startGame} />
      )}
    </main>
  );
}