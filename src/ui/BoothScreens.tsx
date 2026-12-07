import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  type SyntheticEvent,
} from "react";
import { APP_TITLE, GAME_COPY } from "../content/strings";
import type { LeaderboardEntry } from "../booth/leaderboard";
import { RoleMatchupChart } from "./RoleMatchupChart";

interface AttractScreenProps {
  readonly entries: readonly LeaderboardEntry[];
  readonly onBegin: () => void;
  readonly onShowLeaderboard: () => void;
}

interface LeaderboardScreenProps {
  readonly entries: readonly LeaderboardEntry[];
  readonly onReturnToReady: () => void;
}

interface InitialsEntryPanelProps {
  readonly initials: string;
  readonly error: string;
  readonly storageAvailable: boolean;
  readonly onChange: (value: string) => void;
  readonly onSubmit: () => void;
  readonly onSkip: () => void;
}

interface OperatorLogoProps {
  readonly onLongPress: () => void;
}

interface HowToDialogProps {
  readonly onClose: () => void;
  readonly onStartGame: () => void;
}

export function AttractScreen({ entries, onBegin, onShowLeaderboard }: AttractScreenProps) {
  return (
    <section aria-labelledby="attract-title" className="attract-screen">
      <header className="attract-heading">
        <p className="eyebrow">{GAME_COPY.eyebrow}</p>
        <h2 id="attract-title">{GAME_COPY.attractTitle}</h2>
        <p>{GAME_COPY.introduction}</p>
      </header>
      <LeaderboardTable entries={entries} />
      <div className="attract-actions">
        <button className="button-primary" onClick={onBegin} type="button">
          {GAME_COPY.attractPrompt}
        </button>
        <button className="button-secondary" onClick={onShowLeaderboard} type="button">
          {GAME_COPY.viewLeaderboard}
        </button>
      </div>
    </section>
  );
}

export function LeaderboardScreen({ entries, onReturnToReady }: LeaderboardScreenProps) {
  return (
    <section aria-labelledby="leaderboard-title" className="leaderboard-screen">
      <header className="leaderboard-heading">
        <p className="eyebrow">{GAME_COPY.leaderboardEyebrow}</p>
        <h2 id="leaderboard-title">{GAME_COPY.leaderboard}</h2>
      </header>
      <LeaderboardTable entries={entries} />
      <p className="leaderboard-local-notice">{GAME_COPY.leaderboardLocalNotice}</p>
      <button className="button-primary" onClick={onReturnToReady} type="button">
        {GAME_COPY.returnToReady}
      </button>
    </section>
  );
}

export function HowToDialog({ onClose, onStartGame }: HowToDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const steps = [
    { title: GAME_COPY.howToObjectiveTitle, copy: GAME_COPY.howToObjective },
    { title: GAME_COPY.howToCounterTitle, copy: GAME_COPY.howToCounter },
    { title: GAME_COPY.howToPickTitle, copy: GAME_COPY.howToPick },
    { title: GAME_COPY.howToRoundTitle, copy: GAME_COPY.howToRound },
  ];
  const step = steps[activeStep];

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
    dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, []);

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    onClose();
  }

  return (
    <dialog
      aria-describedby="how-to-step-copy"
      aria-labelledby="how-to-title"
      aria-modal="true"
      className="operator-reset-dialog how-to-dialog"
      onCancel={handleCancel}
      ref={dialogRef}
      role="dialog"
    >
      <button
        aria-label={GAME_COPY.closeHowTo}
        className="button-secondary how-to-close"
        onClick={onClose}
        type="button"
      >
        ×
      </button>
      <header>
        <p className="eyebrow">{GAME_COPY.howToPlay}</p>
        <h2 id="how-to-title">{GAME_COPY.howToTitle}</h2>
      </header>
      <p aria-live="polite" className="how-to-progress">
        {GAME_COPY.tutorialStep(activeStep + 1, steps.length)}
      </p>
      <div className="how-to-step">
        <TutorialIllustration step={activeStep} />
        <h3 aria-live="polite">{step.title}</h3>
        <p aria-live="polite" id="how-to-step-copy">{step.copy}</p>
      </div>
      <ol aria-label={GAME_COPY.howToProgress} className="how-to-step-indicators">
        {steps.map((candidate, index) => (
          <li aria-current={index === activeStep ? "step" : undefined} key={candidate.title}>
            <span>{index + 1}</span>
          </li>
        ))}
      </ol>
      <div className="how-to-actions">
        <button className="button-secondary" onClick={onClose} type="button">
          {GAME_COPY.skipHowTo}
        </button>
        <div className="how-to-step-actions">
          <button
            className="button-secondary"
            disabled={activeStep === 0}
            onClick={() => setActiveStep((current) => Math.max(0, current - 1))}
            type="button"
          >
            {GAME_COPY.previousStep}
          </button>
          {activeStep < steps.length - 1 ? (
            <button
              className="button-primary"
              onClick={() => setActiveStep((current) => Math.min(steps.length - 1, current + 1))}
              type="button"
            >
              {GAME_COPY.nextStep}
            </button>
          ) : (
            <button className="button-primary" onClick={onStartGame} type="button">
              {GAME_COPY.startGame}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}

function TutorialIllustration({ step }: { readonly step: number }) {
  if (step === 1) {
    return <RoleMatchupChart />;
  }

  if (step === 0) {
    return (
      <svg aria-hidden="true" className="tutorial-visual" focusable="false" viewBox="0 0 360 112">
        <text className="tutorial-visual-title" x="180" y="22" textAnchor="middle">FIRST TO TWO ROUNDS</text>
        {[1, 2, 3].map((round) => (
          <g key={round} transform={`translate(${48 + (round - 1) * 112} 42)`}>
            <rect height="42" rx="8" width="88" />
            <text textAnchor="middle" x="44" y="17">ROUND {round}</text>
            <circle className={round < 3 ? "tutorial-round-win" : "tutorial-round-pending"} cx="44" cy="30" r="5" />
          </g>
        ))}
      </svg>
    );
  }

  if (step === 2) {
    return (
      <svg aria-hidden="true" className="tutorial-visual" focusable="false" viewBox="0 0 360 112">
        <rect height="66" rx="12" width="116" x="8" y="24" />
        <text className="tutorial-visual-title" textAnchor="middle" x="66" y="50">YOU PICK</text>
        <text textAnchor="middle" x="66" y="70">Choose · lock in</text>
        <path d="M132 57h84m-12-12 12 12-12 12" />
        <circle className="tutorial-timer" cx="276" cy="57" r="34" />
        <text className="tutorial-visual-title" textAnchor="middle" x="276" y="54">12s</text>
        <text textAnchor="middle" x="276" y="72">then coach</text>
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" className="tutorial-visual" focusable="false" viewBox="0 0 360 112">
      {[1, 2, 3].map((duel) => (
        <g key={duel} transform={`translate(${20 + (duel - 1) * 116} 26)`}>
          <rect height="56" rx="8" width="96" />
          <text className="tutorial-visual-title" textAnchor="middle" x="48" y="21">DUEL {duel}</text>
          <path d="M28 34h40" />
          <circle cx="28" cy="44" r="4" />
          <circle cx="68" cy="44" r="4" />
        </g>
      ))}
      <text className="tutorial-visual-caption" textAnchor="middle" x="180" y="100">USED HEROES LOCK NEXT ROUND</text>
    </svg>
  );
}

export function InitialsEntryPanel({
  initials,
  error,
  storageAvailable,
  onChange,
  onSubmit,
  onSkip,
}: InitialsEntryPanelProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  function update(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3));
  }

  return (
    <form aria-labelledby="initials-title" className="initials-panel" onSubmit={submit}>
      <header>
        <p className="eyebrow">{GAME_COPY.leaderboard}</p>
        <h3 id="initials-title">{GAME_COPY.initialsTitle}</h3>
        <p>{GAME_COPY.initialsPrompt}</p>
      </header>
      <label htmlFor="player-initials">{GAME_COPY.initialsLabel}</label>
      <input
        autoCapitalize="characters"
        autoComplete="off"
        id="player-initials"
        maxLength={3}
        onChange={update}
        pattern="[A-Za-z]{3}"
        required
        value={initials}
      />
      <p aria-live="polite" className="form-message" role={error ? "alert" : "status"}>
        {error || (!storageAvailable ? GAME_COPY.storageUnavailable : "")}
      </p>
      <div className="initials-actions">
        <button className="button-primary" type="submit">{GAME_COPY.saveScore}</button>
        <button className="button-secondary" onClick={onSkip} type="button">
          {GAME_COPY.skipScore}
        </button>
      </div>
    </form>
  );
}

export function OperatorLogo({ onLongPress }: OperatorLogoProps) {
  const timer = useRef<number | null>(null);

  function startHold() {
    if (timer.current !== null) {
      return;
    }
    timer.current = window.setTimeout(() => {
      timer.current = null;
      onLongPress();
    }, 3_000);
  }

  function cancelHold() {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
      startHold();
    }
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button === 0) {
      startHold();
    }
  }

  return (
    <button
      aria-label={GAME_COPY.operatorHoldHint}
      className="operator-logo"
      onBlur={cancelHold}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={onKeyDown}
      onKeyUp={cancelHold}
      onPointerCancel={cancelHold}
      onPointerDown={onPointerDown}
      onPointerLeave={cancelHold}
      onPointerUp={cancelHold}
      type="button"
    >
      {APP_TITLE}
    </button>
  );
}

interface OperatorResetDialogProps {
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export function OperatorResetDialog({ onCancel, onConfirm }: OperatorResetDialogProps) {
  return (
    <div className="dialog-backdrop">
      <section
        aria-labelledby="operator-reset-title"
        aria-modal="true"
        className="operator-reset-dialog"
        role="alertdialog"
      >
        <h2 id="operator-reset-title">{GAME_COPY.operatorResetTitle}</h2>
        <p>{GAME_COPY.operatorResetDescription}</p>
        <div className="operator-reset-actions">
          <button autoFocus className="button-secondary" onClick={onCancel} type="button">
            {GAME_COPY.cancel}
          </button>
          <button className="button-primary" onClick={onConfirm} type="button">
            {GAME_COPY.confirmOperatorReset}
          </button>
        </div>
      </section>
    </div>
  );
}

function LeaderboardTable({ entries }: { readonly entries: readonly LeaderboardEntry[] }) {
  return (
    <section aria-label={GAME_COPY.leaderboard} className="leaderboard-panel">
      <h3>{GAME_COPY.leaderboard}</h3>
      {entries.length === 0 ? (
        <p className="leaderboard-empty">{GAME_COPY.leaderboardEmpty}</p>
      ) : (
        <ol className="leaderboard-list">
          {entries.map((entry, index) => (
            <li key={`${entry.initials}-${entry.score}-${entry.achievedAt}-${index}`}>
              <span className="leaderboard-rank">{GAME_COPY.leaderboardRank(index + 1)}</span>
              <strong>{entry.initials}</strong>
              <span>{GAME_COPY.leaderboardPoints(entry.score)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}