interface WebkitFullscreenDocument extends Document {
  readonly webkitFullscreenElement?: Element | null;
  readonly webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface WebkitFullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

export function getFullscreenElement(documentRef: Document): Element | null {
  const fullscreenDocument = documentRef as WebkitFullscreenDocument;
  return documentRef.fullscreenElement ?? fullscreenDocument.webkitFullscreenElement ?? null;
}

export function supportsFullscreen(documentRef: Document): boolean {
  const fullscreenDocument = documentRef as WebkitFullscreenDocument;
  const root = documentRef.documentElement as WebkitFullscreenElement;
  const standardAvailable = documentRef.fullscreenEnabled !== false &&
    typeof root.requestFullscreen === "function" &&
    typeof documentRef.exitFullscreen === "function";
  const webkitAvailable = fullscreenDocument.webkitFullscreenEnabled !== false &&
    typeof root.webkitRequestFullscreen === "function" &&
    typeof fullscreenDocument.webkitExitFullscreen === "function";

  return standardAvailable || webkitAvailable;
}

export async function toggleDocumentFullscreen(documentRef: Document): Promise<void> {
  const fullscreenDocument = documentRef as WebkitFullscreenDocument;
  const root = documentRef.documentElement as WebkitFullscreenElement;
  const currentFullscreenElement = getFullscreenElement(documentRef);

  if (currentFullscreenElement) {
    const exitFullscreen = documentRef.fullscreenElement && documentRef.exitFullscreen
      ? documentRef.exitFullscreen
      : fullscreenDocument.webkitExitFullscreen ?? documentRef.exitFullscreen;
    if (!exitFullscreen) {
      throw new Error("Fullscreen exit is unavailable.");
    }
    await exitFullscreen.call(documentRef);
    return;
  }

  const requestFullscreen = documentRef.fullscreenEnabled !== false && root.requestFullscreen
    ? root.requestFullscreen
    : root.webkitRequestFullscreen ?? root.requestFullscreen;
  if (!requestFullscreen) {
    throw new Error("Fullscreen entry is unavailable.");
  }
  await requestFullscreen.call(root);
}