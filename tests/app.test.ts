import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";
import { createSeries } from "../src/engine/series";
import { startPlaytestSession } from "../src/playtest/session";
import {
  AttractScreen,
  HowToDialog,
  InitialsEntryPanel,
  OperatorResetDialog,
} from "../src/ui/BoothScreens";
import { PickOrderGuide } from "../src/ui/GameComponents";
import { DraftScreen } from "../src/ui/GameScreens";

describe("game preparation screen", () => {
  it("shows the role guidance and start action without starting the pick timer", () => {
    const markup = renderToStaticMarkup(createElement(App));

    expect(markup).toContain("Ready when you are");
    expect(markup).toContain("Start Game");
    expect(markup).toContain("Role counters");
    expect(markup).toContain("No-Repeat rule");
    expect(markup).toContain("Hold the Draft Rush logo for 3 seconds");
    expect(markup).toContain("Enter fullscreen");
    expect(markup).toContain("Sound muted");
    expect(markup).not.toContain('role="timer"');
    expect(markup).not.toContain("Choose your hero");
  });

  it("renders an accessible, skippable how-to dialog", () => {
    const markup = renderToStaticMarkup(
      createElement(HowToDialog, {
        onClose: () => undefined,
        onStartGame: () => undefined,
      }),
    );

    expect(markup).toContain('role="dialog"');
    expect(markup).toContain('aria-modal="true"');
    expect(markup).toContain("Draft in three steps");
    expect(markup).toContain("No-Repeat rule");
    expect(markup).toContain("Skip guide");
    expect(markup).toContain("Start Game");
  });

  it("shows an attract prompt and an explicit leaderboard entry point", () => {
    const markup = renderToStaticMarkup(
      createElement(AttractScreen, {
        entries: [],
        onBegin: () => undefined,
        onShowLeaderboard: () => undefined,
      }),
    );

    expect(markup).toContain("The arena is ready");
    expect(markup).toContain("Tap to begin or press any key.");
    expect(markup).toContain("View leaderboard");
    expect(markup).toContain("No scores yet.");
  });

  it("renders the initials form and operator reset confirmation accessibly", () => {
    const initialsMarkup = renderToStaticMarkup(
      createElement(InitialsEntryPanel, {
        initials: "RSH",
        error: "",
        storageAvailable: true,
        onChange: () => undefined,
        onSubmit: () => undefined,
        onSkip: () => undefined,
      }),
    );
    const resetMarkup = renderToStaticMarkup(
      createElement(OperatorResetDialog, {
        onCancel: () => undefined,
        onConfirm: () => undefined,
      }),
    );

    expect(initialsMarkup).toContain('id="player-initials"');
    expect(initialsMarkup).toContain("Save score");
    expect(initialsMarkup).toContain("Skip and view leaderboard");
    expect(resetMarkup).toContain('role="alertdialog"');
    expect(resetMarkup).toContain("Reset booth data?");
  });
});

describe("keyboard hero roster", () => {
  it("keeps one available hero in the tab order for arrow-key navigation", () => {
    const { series } = startPlaytestSession(20261206);
    const markup = renderToStaticMarkup(
      createElement(DraftScreen, {
        series,
        isPlayerTurn: true,
        activeSide: "player",
        remainingSeconds: 12,
        selectedHeroId: null,
        announcement: "",
        onSelectHero: () => undefined,
        onLockIn: () => undefined,
      }),
    );

    expect([...markup.matchAll(/<button[^>]*tabindex="0"/g)]).toHaveLength(1);
    expect([...markup.matchAll(/<button[^>]*tabindex="-1"/g)]).toHaveLength(11);
    expect(markup).toContain("You Pick First");
    expect(markup).toContain("Arrow = beats");
    expect(markup).not.toContain("Counters Coach");
  });
});

describe("draft guidance", () => {
  it("shows the correct round starter and highlights available counters to the coach's paired pick", () => {
    const series = {
      ...createSeries(20261206),
      picks: [{
        side: "coach" as const,
        heroId: "bastion" as const,
        slot: 0,
        autoPicked: false,
        secondsRemaining: 12,
      }],
    };
    const markup = renderToStaticMarkup(
      createElement(DraftScreen, {
        series,
        isPlayerTurn: true,
        activeSide: "player",
        remainingSeconds: 12,
        selectedHeroId: null,
        announcement: "",
        onSelectHero: () => undefined,
        onLockIn: () => undefined,
      }),
    );

    expect(markup).toContain("You Pick First");
    expect(markup.match(/Counters Coach/g)).toHaveLength(2);
    expect(markup).toContain("aria-label=\"Round-by-round pick order\"");
    expect(markup).toContain("aria-current=\"step\"");
  });

  it("shows Coach Picks First for round two and keeps all three round openers visible", () => {
    const markup = renderToStaticMarkup(
      createElement(PickOrderGuide, { roundNumber: 2, series: createSeries(20261206) }),
    );

    expect(markup).toContain("Coach Picks First");
    expect(markup).toContain("R1");
    expect(markup).toContain("R2");
    expect(markup).toContain("R3");
    expect(markup).toContain("aria-current=\"step\"");
  });
});