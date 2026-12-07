import { useRef, useState, type KeyboardEvent } from "react";
import { getAvailableHeroesForSide, type CompletedRound, type SeriesState } from "../engine/series";
import { getHero, type HeroId } from "../engine/heroes";
import { roleBeats } from "../engine/roles";
import { getPickTimerSeconds } from "../engine/scoring";
import type { Side } from "../engine/types";
import { getCoachNoteKind } from "../engine/coachNote";
import { COACH_NOTE_COPY, GAME_COPY } from "../content/strings";
import { HeroCard } from "./HeroCard";
import { DuelReveal, PickOrderGuide, TeamSlots, TimerRing } from "./GameComponents";
import { RoleMatchupChart } from "./RoleMatchupChart";

const ROSTER_HERO_IDS: readonly HeroId[] = [
  "prism",
  "nova",
  "comet",
  "bastion",
  "vector",
  "shard",
  "fang",
  "monolith",
  "pulse",
  "orbit",
  "echo",
  "weave",
];
const ROSTER_HEROES = ROSTER_HERO_IDS.map(getHero);

interface DraftScreenProps {
  readonly series: SeriesState;
  readonly isPlayerTurn: boolean;
  readonly activeSide: Side;
  readonly remainingSeconds: number;
  readonly selectedHeroId: HeroId | null;
  readonly announcement: string;
  readonly onSelectHero: (heroId: HeroId) => void;
  readonly onLockIn: () => void;
}

interface ReadyScreenProps {
  readonly onStartGame: () => void;
  readonly onShowHowTo: () => void;
}

export function ReadyScreen({ onStartGame, onShowHowTo }: ReadyScreenProps) {
  return (
    <section aria-labelledby="ready-title" className="ready-screen" tabIndex={-1}>
      <header className="ready-header">
        <p className="eyebrow">{GAME_COPY.draftLabel}</p>
        <h2 id="ready-title">{GAME_COPY.readyTitle}</h2>
        <p>{GAME_COPY.preparationCopy}</p>
      </header>

      <div className="ready-guidance">
        <RoleMatchupChart />
        <p className="ready-rule">{GAME_COPY.noRepeatRule}</p>
      </div>

      <div className="ready-actions">
        <button className="button-primary ready-start-button" onClick={onStartGame} type="button">
          {GAME_COPY.startGame}
        </button>
        <button className="button-secondary" onClick={onShowHowTo} type="button">
          {GAME_COPY.howToPlay}
        </button>
      </div>
    </section>
  );
}

export function RoleCycleDisclosure({ roundNumber }: { readonly roundNumber: number }) {
  const [expanded, setExpanded] = useState(roundNumber === 1);
  const diagramId = "draft-role-counter-cycle";

  return (
    <div className="role-cycle-disclosure">
      <button
        aria-controls={diagramId}
        aria-expanded={expanded}
        className="role-cycle-toggle"
        onClick={() => setExpanded((current) => !current)}
        type="button"
      >
        <span>{expanded ? GAME_COPY.hideRoleCycle : GAME_COPY.showRoleCycle}</span>
        <span aria-hidden="true" className="role-cycle-toggle-icon">{expanded ? "−" : "+"}</span>
      </button>
      <div className="role-cycle-disclosure-content" hidden={!expanded} id={diagramId}>
        <RoleMatchupChart />
      </div>
    </div>
  );
}

export function DraftScreen({
  series,
  isPlayerTurn,
  activeSide,
  remainingSeconds,
  selectedHeroId,
  announcement,
  onSelectHero,
  onLockIn,
}: DraftScreenProps) {
  const heroGrid = useRef<HTMLDivElement>(null);
  const [focusedHeroId, setFocusedHeroId] = useState<HeroId | null>(null);
  const availableHeroes = getAvailableHeroesForSide(series, "player");
  const availableHeroIds = new Set(availableHeroes.map((hero) => hero.id));
  const roundNumber = series.rounds.length + 1;
  const playerSlot = series.picks.filter((pick) => pick.side === "player").length;
  const coachPickForPlayerSlot = series.picks.find(
    (pick) => pick.side === "coach" && pick.slot === playerSlot,
  );
  const coachHeroForPlayerSlot = coachPickForPlayerSlot
    ? getHero(coachPickForPlayerSlot.heroId)
    : undefined;
  const rovingHeroId = focusedHeroId && availableHeroIds.has(focusedHeroId)
    ? focusedHeroId
    : availableHeroes[0]?.id;
  const previouslyUsedHeroes = new Map<HeroId, number>();
  const pickedThisRound = new Map<HeroId, Side>();

  for (const round of series.rounds) {
    for (const pick of round.picks) {
      if (pick.side === "player" && !previouslyUsedHeroes.has(pick.heroId)) {
        previouslyUsedHeroes.set(pick.heroId, round.roundNumber);
      }
    }
  }
  for (const pick of series.picks) {
    pickedThisRound.set(pick.heroId, pick.side);
  }

  function moveGridFocus(event: KeyboardEvent<HTMLDivElement>) {
    const directions = {
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
    } as const;
    const direction = directions[event.key as keyof typeof directions];
    const current = event.target;

    if (!direction || !(current instanceof HTMLButtonElement)) {
      return;
    }

    const buttons = Array.from(
      heroGrid.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [],
    );
    const currentRect = current.getBoundingClientRect();
    const currentX = currentRect.left + currentRect.width / 2;
    const currentY = currentRect.top + currentRect.height / 2;
    const [directionX, directionY] = direction;
    const next = buttons
      .filter((button) => button !== current)
      .map((button) => {
        const rect = button.getBoundingClientRect();
        const deltaX = rect.left + rect.width / 2 - currentX;
        const deltaY = rect.top + rect.height / 2 - currentY;
        const distanceAlong = deltaX * directionX + deltaY * directionY;
        const distanceAcross = Math.abs(deltaX * directionY - deltaY * directionX);
        return { button, score: distanceAlong + distanceAcross * 2, distanceAlong };
      })
      .filter((candidate) => candidate.distanceAlong > 0)
      .sort((left, right) => left.score - right.score)[0]?.button;

    if (next) {
      event.preventDefault();
      next.focus();
    }
  }

  return (
    <section aria-label={GAME_COPY.draftScreen} className="draft-screen" tabIndex={-1}>
      <div className="draft-board">
        <TeamSlots activeSide={activeSide} picks={series.picks} side="player" />
        <section aria-label={GAME_COPY.heroRoster} className="roster-panel">
          <div className="roster-heading">
            <div className="roster-heading-copy">
              <p className="eyebrow">{GAME_COPY.draftLabel}</p>
              <h2>{GAME_COPY.chooseHero}</h2>
              <p className="muted-copy">{GAME_COPY.noRepeatRule}</p>
              <PickOrderGuide roundNumber={roundNumber} series={series} />
            </div>
            <TimerRing duration={getPickTimerSeconds(roundNumber)} seconds={remainingSeconds} />
          </div>

          <RoleCycleDisclosure roundNumber={roundNumber} />

          <div
            aria-label={GAME_COPY.heroRoster}
            className="hero-grid"
            onKeyDown={moveGridFocus}
            ref={heroGrid}
            role="group"
          >
            {ROSTER_HEROES.map((hero) => {
              const priorRound = previouslyUsedHeroes.get(hero.id);
              const takenBy = pickedThisRound.get(hero.id);
              const status = priorRound !== undefined
                ? GAME_COPY.lockedFromRound(priorRound)
                : takenBy
                  ? GAME_COPY.takenBy(takenBy === "player" ? GAME_COPY.player : GAME_COPY.coach)
                  : GAME_COPY.available;

              return (
                <HeroCard
                  available={isPlayerTurn && availableHeroIds.has(hero.id)}
                  countersCoach={Boolean(
                    isPlayerTurn &&
                    availableHeroIds.has(hero.id) &&
                    coachHeroForPlayerSlot &&
                    roleBeats(hero.role, coachHeroForPlayerSlot.role),
                  )}
                  hero={hero}
                  key={hero.id}
                  onFocus={() => setFocusedHeroId(hero.id)}
                  onSelect={() => onSelectHero(hero.id)}
                  selected={selectedHeroId === hero.id}
                  status={status}
                  tabIndex={hero.id === rovingHeroId && isPlayerTurn ? 0 : -1}
                />
              );
            })}
          </div>

          <div className="draft-actions">
            <div>
              <p className="coach-tip">{GAME_COPY.coachTip}</p>
              <p aria-live="polite" className="draft-announcement" role="status">
                {announcement || (isPlayerTurn ? GAME_COPY.playerTurn : GAME_COPY.coachTurn)}
              </p>
            </div>
            <button className="button-primary lock-in-button" disabled={!isPlayerTurn || selectedHeroId === null} onClick={onLockIn} type="button">
              {GAME_COPY.lockIn}
            </button>
          </div>
        </section>
        <TeamSlots activeSide={activeSide} picks={series.picks} side="coach" />
      </div>
    </section>
  );
}

interface RoundResultScreenProps {
  readonly round: CompletedRound;
  readonly onContinue: () => void;
}

export function RoundResultScreen({ round, onContinue }: RoundResultScreenProps) {
  const playerWon = round.result.winner === "player";

  return (
    <section aria-labelledby="round-result-title" className="result-screen" tabIndex={-1}>
      <header className="result-header">
        <p className="eyebrow">{GAME_COPY.roundResult}</p>
        <h2
          aria-live="polite"
          className={`result-banner${playerWon ? " is-win" : " is-loss"}`}
          id="round-result-title"
          role="status"
        >
          {GAME_COPY.roundWinner(playerWon ? GAME_COPY.player : GAME_COPY.coach)}
        </h2>
        <p className="result-subtitle">
          {GAME_COPY.roundLabel(round.roundNumber)} · {GAME_COPY.roundScore}: {round.scoreAwarded}
        </p>
      </header>

      <ol aria-label={GAME_COPY.duelResults} className="duel-results">
        {round.result.duels.map((duel, index) => (
          <DuelReveal duel={duel} index={index} key={`${round.roundNumber}-${index}`} />
        ))}
      </ol>

      <aside className="coach-note">
        <p className="eyebrow">{GAME_COPY.coachNote}</p>
        <p>{COACH_NOTE_COPY[getCoachNoteKind(round)]}</p>
      </aside>

      <button className="button-primary continue-button" onClick={onContinue} type="button">
        {GAME_COPY.nextRound(round.roundNumber + 1)}
      </button>
    </section>
  );
}

interface SeriesResultScreenProps {
  readonly series: SeriesState;
  readonly finalRound: CompletedRound;
  readonly onPlayAgain: () => void;
  readonly onViewLeaderboard: () => void;
}

export function SeriesResultScreen({
  series,
  finalRound,
  onPlayAgain,
  onViewLeaderboard,
}: SeriesResultScreenProps) {
  const playerWon = series.wins.player > series.wins.coach;

  return (
    <section aria-labelledby="series-result-title" className="result-screen series-result-screen" tabIndex={-1}>
      <header className="result-header">
        <p className="eyebrow">{GAME_COPY.seriesResult}</p>
        <h2 className={`result-banner${playerWon ? " is-win" : " is-loss"}`} id="series-result-title">
          {playerWon ? GAME_COPY.playerWinsSeries : GAME_COPY.coachWinsSeries}
        </h2>
      </header>

      <div aria-label={GAME_COPY.matchStats} className="match-stats">
        <article className="stat-card">
          <span>{GAME_COPY.seriesScore}</span>
          <strong>{series.score}</strong>
        </article>
        <article className="stat-card">
          <span>{GAME_COPY.roundRecord}</span>
          <strong>{series.wins.player} — {series.wins.coach}</strong>
        </article>
        <article className="stat-card">
          <span>{GAME_COPY.roundsPlayed}</span>
          <strong>{series.rounds.length}</strong>
        </article>
      </div>

      <section aria-label={GAME_COPY.finalRoundReveal} className="final-round-reveal">
        <h3>{GAME_COPY.finalRoundReveal}</h3>
        <ol aria-label={GAME_COPY.duelResults} className="duel-results">
          {finalRound.result.duels.map((duel, index) => (
            <DuelReveal duel={duel} index={index} key={`${finalRound.roundNumber}-${index}`} />
          ))}
        </ol>
      </section>

      <aside className="coach-note">
        <p className="eyebrow">{GAME_COPY.coachNote}</p>
        <p>{COACH_NOTE_COPY[getCoachNoteKind(finalRound)]}</p>
      </aside>

      <div className="series-result-actions">
        <button className="button-primary continue-button" onClick={onPlayAgain} type="button">
          {GAME_COPY.playAgain}
        </button>
        <button className="button-secondary" onClick={onViewLeaderboard} type="button">
          {GAME_COPY.viewLeaderboard}
        </button>
      </div>
    </section>
  );
}