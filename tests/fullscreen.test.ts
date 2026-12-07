import { describe, expect, it, vi } from "vitest";
import {
  getFullscreenElement,
  supportsFullscreen,
  toggleDocumentFullscreen,
} from "../src/ui/fullscreen";

describe("fullscreen support", () => {
  it("uses the standard fullscreen API when available", async () => {
    const requestFullscreen = vi.fn();
    const exitFullscreen = vi.fn();
    const documentRef = {
      documentElement: { requestFullscreen },
      exitFullscreen,
      fullscreenEnabled: true,
      fullscreenElement: null,
    } as unknown as Document;

    expect(supportsFullscreen(documentRef)).toBe(true);
    await toggleDocumentFullscreen(documentRef);
    expect(requestFullscreen).toHaveBeenCalledOnce();

    const activeDocument = {
      ...documentRef,
      fullscreenElement: {} as Element,
    } as Document;
    await toggleDocumentFullscreen(activeDocument);
    expect(exitFullscreen).toHaveBeenCalledOnce();
  });

  it("falls back to WebKit fullscreen APIs when the browser exposes them", async () => {
    const webkitRequestFullscreen = vi.fn();
    const webkitExitFullscreen = vi.fn();
    const documentRef = {
      documentElement: { webkitRequestFullscreen },
      fullscreenEnabled: false,
      webkitExitFullscreen,
      webkitFullscreenEnabled: true,
      webkitFullscreenElement: null,
    } as unknown as Document;

    expect(supportsFullscreen(documentRef)).toBe(true);
    await toggleDocumentFullscreen(documentRef);
    expect(webkitRequestFullscreen).toHaveBeenCalledOnce();

    const activeDocument = {
      ...documentRef,
      webkitFullscreenElement: {} as Element,
    } as Document;
    expect(getFullscreenElement(activeDocument)).not.toBeNull();
    await toggleDocumentFullscreen(activeDocument);
    expect(webkitExitFullscreen).toHaveBeenCalledOnce();
  });

  it("reports unsupported fullscreen without claiming the request succeeded", () => {
    const documentRef = {
      documentElement: {},
      fullscreenEnabled: false,
    } as unknown as Document;

    expect(supportsFullscreen(documentRef)).toBe(false);
  });
});