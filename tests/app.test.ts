import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";
import { GAME_COPY } from "../src/content/strings";
import { createSeries } from "../src/engine/series";
import { startPlaytestSession } from "../src/playtest/session";
import {
  AttractScreen,
  HowToDialog,
  InitialsEntryPanel,
  OperatorResetDialog,
} from "../src/ui/BoothScreens";
import { PickOrderGuide, TimerRing } from "../src/ui/GameComponents";
import { DraftScreen, RoleCycleDisclosure } from "../src/ui/GameScreens";
import { RoleMatchupChart } from "../src/ui/RoleMatchupChart";

describe("game preparation screen", () => {
  it("shows the role guidance and start action without starting the pick timer", () => {
    const markup = renderToStaticMarkup(createElement(App));

    expect(markup).toContain("Pick 3. Counter the coach. Win 2 of 3.");
    expect(markup).toContain("Start Game");
    expect(markup).toContain("Role counter cycle");
    expect(markup).toContain(
      'aria-label="Guard beats Striker, Striker beats Assassin, Assassin beats Control, Control beats Scout, and Scout beats Guard."',
    );
    expect(markup).not.toContain('class="role-cycle"');
    expect(markup).not.toContain("1. Guard");
    expect(markup).not.toContain("Guard → Striker → Assassin → Control → Scout");
    expect(markup).toContain("No-Repeat rule");
    expect(markup).toContain("Hold the Draft Rush logo for 3 seconds");
    expect(markup).toContain("Fullscreen unavailable");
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
    expect(markup).toContain("Quick-start tutorial");
    expect(markup).toContain("Win two rounds");
    expect(markup).toContain("Step 1 of 4");
    expect(GAME_COPY.howToPick).toContain(
      "15 seconds in Rounds 1 and 2, and 12 seconds in Round 3",
    );
    expect(markup).toContain('aria-label="Tutorial steps"');
    expect(markup).toContain("tutorial-visual");
    expect(markup).toContain("disabled=\"\"");
    expect(markup).toContain("Next");
    expect(markup).toContain("Skip guide");
    expect(markup).not.toContain("Start Game");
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
    expect(markup).toContain("Role counter cycle");
    expect(markup).not.toContain('class="role-cycle"');
    expect(markup).not.toContain("1. Guard");
    expect(markup).not.toContain("Guard → Striker → Assassin → Control → Scout");
    expect(markup).not.toContain("Counters Coach");
    expect(
      [...markup.matchAll(/class="hero-name">([^<]+)<\/span>/g)].map(([, name]) => name),
    ).toEqual([
      "Prism",
      "Nova",
      "Comet",
      "Bastion",
      "Vector",
      "Shard",
      "Fang",
      "Monolith",
      "Pulse",
      "Orbit",
      "Echo",
      "Weave",
    ]);
    expect(markup.match(/class="hero-glyph"/g)).toHaveLength(12);
    expect(markup).not.toContain("hero-role-frame");
    expect(markup.match(/<button[^>]*data-role="guard"/g)).toHaveLength(2);
    expect(markup.match(/<button[^>]*data-role="striker"/g)).toHaveLength(3);
    expect(markup.match(/<button[^>]*data-role="assassin"/g)).toHaveLength(2);
    expect(markup.match(/<button[^>]*data-role="control"/g)).toHaveLength(3);
    expect(markup.match(/<button[^>]*data-role="scout"/g)).toHaveLength(2);
  });
});

describe("draft timer ring", () => {
  it("uses the full ring for the current round's timer duration", () => {
    const earlyRound = renderToStaticMarkup(
      createElement(TimerRing, { duration: 15, seconds: 15 }),
    );
    const finalRound = renderToStaticMarkup(
      createElement(TimerRing, { duration: 12, seconds: 12 }),
    );

    expect(earlyRound).toContain('aria-label="15 seconds left to pick"');
    expect(finalRound).toContain('aria-label="12 seconds left to pick"');
    expect(earlyRound).toContain("stroke-dashoffset:0");
    expect(finalRound).toContain("stroke-dashoffset:0");
  });

  it("shows amber urgency at ten seconds and a pulsing-level class at five", () => {
    const calm = renderToStaticMarkup(createElement(TimerRing, { duration: 15, seconds: 11 }));
    const warning = renderToStaticMarkup(createElement(TimerRing, { duration: 15, seconds: 10 }));
    const urgent = renderToStaticMarkup(createElement(TimerRing, { duration: 15, seconds: 5 }));

    expect(calm).toContain('class="timer-ring"');
    expect(warning).toContain('class="timer-ring is-warning"');
    expect(urgent).toContain('class="timer-ring is-warning is-urgent"');
  });
});

describe("draft role cycle disclosure", () => {
  it("starts expanded in Round 1 and collapsed in later rounds", () => {
    const firstRound = renderToStaticMarkup(
      createElement(RoleCycleDisclosure, { roundNumber: 1 }),
    );
    const secondRound = renderToStaticMarkup(
      createElement(RoleCycleDisclosure, { roundNumber: 2 }),
    );

    expect(firstRound).toContain('aria-expanded="true"');
    expect(firstRound).toContain("Hide role counter cycle");
    expect(firstRound).not.toContain('hidden=""');
    expect(secondRound).toContain('aria-expanded="false"');
    expect(secondRound).toContain("Show role counter cycle");
    expect(secondRound).toContain('hidden=""');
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
    expect(markup).toContain(
      'aria-label="Guard beats Striker, Striker beats Assassin, Assassin beats Control, Control beats Scout, and Scout beats Guard."',
    );
    expect(markup).not.toContain('class="role-cycle"');
    expect(markup).not.toContain("is-coach-counter");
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

describe("role counter cycle diagram", () => {
  it("renders the five-role pentagon and explains the complete cycle accessibly", () => {
    const markup = renderToStaticMarkup(createElement(RoleMatchupChart));

    expect(markup).toContain('viewBox="0 0 360 260"');
    expect(markup.match(/class="role-cycle-arrow"/g)).toHaveLength(5);
    expect(markup.match(/class="role-cycle-node"/g)).toHaveLength(5);
    expect(markup).toContain(
      'aria-label="Guard beats Striker, Striker beats Assassin, Assassin beats Control, Control beats Scout, and Scout beats Guard."',
    );
    expect(markup).not.toContain("<table");
  });
});

describe("result wording", () => {
  it("uses past-tense winner copy", () => {
    expect(GAME_COPY.roundWinner(GAME_COPY.player)).toBe("You won the round");
    expect(GAME_COPY.playerWinsSeries).toBe("You won the series");
    expect(GAME_COPY.coachWinsSeries).toBe("Normal won the series");
  });
});