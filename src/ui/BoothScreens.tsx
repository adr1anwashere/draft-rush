import {
  useEffect,
  useRef,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  type SyntheticEvent,
} from "react";
import { APP_TITLE, GAME_COPY } from "../content/strings";
import type { LeaderboardEntry } from "../booth/leaderboard";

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
      aria-describedby="how-to-steps"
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
      <ol className="how-to-list" id="how-to-steps">
        <li>{GAME_COPY.howToCounter}</li>
        <li>{GAME_COPY.howToPick}</li>
        <li>{GAME_COPY.howToLockout}</li>
      </ol>
      <div className="how-to-actions">
        <button className="button-secondary" onClick={onClose} type="button">
          {GAME_COPY.skipHowTo}
        </button>
        <button className="button-primary" onClick={onStartGame} type="button">
          {GAME_COPY.startGame}
        </button>
      </div>
    </dialog>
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