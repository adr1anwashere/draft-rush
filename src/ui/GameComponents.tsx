import type { CSSProperties } from "react";
import {
  getRoundFirstDrafter,
  type CompletedRound,
  type DraftPick,
  type SeriesState,
} from "../engine/series";
import type { DuelResult } from "../engine/duel";
import { getHero, type Hero } from "../engine/heroes";
import { ROLES, roleAdvantage } from "../engine/roles";
import type { Side } from "../engine/types";
import { GAME_COPY } from "../content/strings";
import { HeroGlyph } from "./HeroGlyph";

interface RoundPipsProps {
  readonly rounds: readonly CompletedRound[];
}

export function RoundPips({ rounds }: RoundPipsProps) {
  return (
    <ol aria-label={GAME_COPY.roundProgress} className="round-pips">
      {[0, 1, 2].map((index) => {
        const round = rounds[index];
        const status = round
          ? round.result.winner === "player"
            ? GAME_COPY.won
            : GAME_COPY.lost
          : GAME_COPY.notPlayed;
        const marker = round
          ? round.result.winner === "player"
            ? GAME_COPY.wonMark
            : GAME_COPY.lostMark
          : String(index + 1);

        return (
          <li
            aria-label={GAME_COPY.roundStatus(index + 1, status)}
            className={`round-pip ${round ? `is-${status}` : "is-pending"}`}
            key={index}
          >
            {marker}
          </li>
        );
      })}
    </ol>
  );
}

interface PickOrderGuideProps {
  readonly series: SeriesState;
  readonly roundNumber: number;
}

export function PickOrderGuide({ series, roundNumber }: PickOrderGuideProps) {
  const firstPicker = getRoundFirstDrafter(series, roundNumber);

  return (
    <section aria-label={GAME_COPY.roundPickOrder} className="pick-order-guide">
      <div className="pick-priority-banner">
        <span>{GAME_COPY.roundLabel(roundNumber)} · {GAME_COPY.turnPriority}</span>
        <strong>
          {firstPicker === "player" ? GAME_COPY.youPickFirst : GAME_COPY.coachPicksFirst}
        </strong>
      </div>
      <ol aria-label={GAME_COPY.roundPickOrder} className="pick-order-rounds">
        {[1, 2, 3].map((round) => {
          const roundFirstPicker = getRoundFirstDrafter(series, round);

          return (
            <li
              aria-current={round === roundNumber ? "step" : undefined}
              key={round}
            >
              <span>{GAME_COPY.roundShort(round)}</span>
              <strong>{roundFirstPicker === "player" ? GAME_COPY.player : GAME_COPY.coach}</strong>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

interface TimerRingProps {
  readonly seconds: number;
}

export function TimerRing({ seconds }: TimerRingProps) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - seconds / 12);

  return (
    <div
      aria-label={GAME_COPY.timerLabel(seconds)}
      className={`timer-ring${seconds <= 3 ? " is-warning" : ""}`}
      role="timer"
    >
      <svg aria-hidden="true" viewBox="0 0 72 72">
        <circle className="timer-track" cx="36" cy="36" r={radius} />
        <circle
          className="timer-progress"
          cx="36"
          cy="36"
          r={radius}
          style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
        />
      </svg>
      <span>{seconds}</span>
    </div>
  );
}

interface TeamSlotsProps {
  readonly side: Side;
  readonly picks: readonly DraftPick[];
  readonly activeSide: Side;
}

export function TeamSlots({ side, picks, activeSide }: TeamSlotsProps) {
  const isPlayer = side === "player";
  const sideName = isPlayer ? GAME_COPY.player : GAME_COPY.coach;

  return (
    <section
      aria-label={isPlayer ? GAME_COPY.yourTeam : GAME_COPY.coachTeam}
      className={`team-panel team-${side}`}
    >
      <h2>{sideName}</h2>
      <ol className="team-slots">
        {[0, 1, 2].map((slot) => {
          const pick = picks.find((candidate) => candidate.side === side && candidate.slot === slot);
          const heroData = pick ? getHero(pick.heroId) : undefined;
          const stateLabel = pick
            ? pick.autoPicked
              ? GAME_COPY.autoPicked
              : GAME_COPY.lockedIn
            : activeSide === side
              ? GAME_COPY.pickNow
              : GAME_COPY.waiting;

          return (
            <li className={`team-slot${pick ? " is-filled" : ""}`} key={slot}>
              {heroData ? (
                <>
                  <HeroGlyph color={heroData.color} role={heroData.role} shape={heroData.shape} size={34} />
                  <span className="slot-copy">
                    <strong>{heroData.name}</strong>
                    <span>{heroData.role}</span>
                  </span>
                  <span className="slot-status">{stateLabel}</span>
                </>
              ) : (
                <>
                  <span className="slot-number">{slot + 1}</span>
                  <span className="slot-copy">
                    <strong>{isPlayer ? GAME_COPY.yourPick : GAME_COPY.coachPick}</strong>
                    <span>{stateLabel}</span>
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function RoleCycle() {
  return (
    <section aria-label={GAME_COPY.roleCycle} className="role-cycle">
      <div className="role-cycle-heading">
        <p>{GAME_COPY.roleCycle}</p>
        <span>{GAME_COPY.roleCycleArrowMeaning}</span>
      </div>
      <ol aria-label={GAME_COPY.roleCycleHelp}>
        {ROLES.map((role, index) => (
          <li key={role}>
            <span>{role}</span>
            <span aria-hidden="true" className="cycle-arrow">
              {index === ROLES.length - 1 ? "↺" : "→"}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

interface DuelRevealProps {
  readonly duel: DuelResult;
  readonly index: number;
}

export function DuelReveal({ duel, index }: DuelRevealProps) {
  const advantage = roleAdvantage(duel.player.role, duel.coach.role);
  const reason =
    advantage > 0
      ? GAME_COPY.playerCounter
      : advantage < 0
        ? GAME_COPY.coachCounter
        : GAME_COPY.neutralRoles;
  const resultLabel =
    duel.winner === "even"
      ? GAME_COPY.even
      : duel.winner === "player"
        ? GAME_COPY.player
        : GAME_COPY.coach;

  return (
    <li
      aria-label={GAME_COPY.duelLabel(index + 1)}
      className="duel-row"
      style={{ "--reveal-delay": `${index * 160}ms` } as CSSProperties}
    >
      <HeroSummary hero={duel.player} score={duel.playerScore} side="player" />
      <div className="duel-verdict">
        <strong>{resultLabel}</strong>
        <span>{duel.playerScore} — {duel.coachScore}</span>
        <small>{reason}</small>
      </div>
      <HeroSummary hero={duel.coach} score={duel.coachScore} side="coach" />
    </li>
  );
}

function HeroSummary({
  hero,
  score,
  side,
}: {
  readonly hero: Hero;
  readonly score: number;
  readonly side: Side;
}) {
  return (
    <div
      className={`duel-hero duel-hero-${side}`}
      style={{ "--hero-color": hero.color } as CSSProperties}
    >
      <HeroGlyph color={hero.color} role={hero.role} shape={hero.shape} size={36} />
      <span className="duel-hero-copy">
        <strong>{hero.name}</strong>
        <span>{hero.role}</span>
      </span>
      <strong className="duel-score">{score}</strong>
    </div>
  );
}