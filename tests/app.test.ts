import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";

describe("game preparation screen", () => {
  it("shows the role guidance and start action without starting the pick timer", () => {
    const markup = renderToStaticMarkup(createElement(App));

    expect(markup).toContain("Ready when you are");
    expect(markup).toContain("Start Game");
    expect(markup).toContain("Role counter cycle");
    expect(markup).toContain("No-Repeat rule");
    expect(markup).not.toContain('role="timer"');
    expect(markup).not.toContain("Choose your hero");
  });
});