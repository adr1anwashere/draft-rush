import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";
import {
  AttractScreen,
  InitialsEntryPanel,
  OperatorResetDialog,
} from "../src/ui/BoothScreens";

describe("game preparation screen", () => {
  it("shows the role guidance and start action without starting the pick timer", () => {
    const markup = renderToStaticMarkup(createElement(App));

    expect(markup).toContain("Ready when you are");
    expect(markup).toContain("Start Game");
    expect(markup).toContain("Role counter cycle");
    expect(markup).toContain("No-Repeat rule");
    expect(markup).toContain("Hold the Draft Rush logo for 3 seconds");
    expect(markup).toContain("Enter fullscreen");
    expect(markup).toContain("Sound muted");
    expect(markup).not.toContain('role="timer"');
    expect(markup).not.toContain("Choose your hero");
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