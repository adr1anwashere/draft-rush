export const MAX_LEADERBOARD_ENTRIES = 5;
export const DEFAULT_MUTED = true;

const LEADERBOARD_KEY = "draft-rush.leaderboard.v1";
const SETTINGS_KEY = "draft-rush.settings.v1";
const BLOCKED_INITIALS = new Set(["ASS", "FAG", "FUC", "FUK", "KKK", "WTF"]);

export interface LeaderboardEntry {
  readonly initials: string;
  readonly score: number;
  readonly achievedAt: number;
}

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface BoothData {
  readonly leaderboard: readonly LeaderboardEntry[];
  readonly muted: boolean;
  readonly storageAvailable: boolean;
}

export type InitialsValidation = "format" | "blocked" | null;

export function validateInitials(value: string): InitialsValidation {
  const initials = value.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(initials)) {
    return "format";
  }
  return BLOCKED_INITIALS.has(initials) ? "blocked" : null;
}

export function rankLeaderboard(
  entries: readonly LeaderboardEntry[],
): LeaderboardEntry[] {
  return [...entries].sort(
    (left, right) =>
      right.score - left.score ||
      left.achievedAt - right.achievedAt ||
      left.initials.localeCompare(right.initials),
  );
}

export function trimLeaderboard(
  entries: readonly LeaderboardEntry[],
): LeaderboardEntry[] {
  return rankLeaderboard(entries).slice(0, MAX_LEADERBOARD_ENTRIES);
}

export function qualifiesForLeaderboard(
  score: number,
  entries: readonly LeaderboardEntry[],
): boolean {
  if (!Number.isSafeInteger(score) || score < 0) {
    return false;
  }
  if (entries.length < MAX_LEADERBOARD_ENTRIES) {
    return true;
  }
  return score > trimLeaderboard(entries).at(-1)!.score;
}

export function insertLeaderboardEntry(
  entries: readonly LeaderboardEntry[],
  entry: LeaderboardEntry,
): LeaderboardEntry[] {
  return trimLeaderboard([...entries, entry]);
}

export function loadBoothData(
  storage: KeyValueStorage | null = getBrowserStorage(),
): BoothData {
  if (!storage) {
    return { leaderboard: [], muted: DEFAULT_MUTED, storageAvailable: false };
  }

  let storageAvailable = true;
  let leaderboard: LeaderboardEntry[] = [];
  let muted = DEFAULT_MUTED;

  try {
    const rawLeaderboard = storage.getItem(LEADERBOARD_KEY);
    if (rawLeaderboard) {
      try {
        const parsed: unknown = JSON.parse(rawLeaderboard);
        if (isLeaderboardPayload(parsed)) {
          leaderboard = trimLeaderboard(parsed.entries.filter(isLeaderboardEntry));
        } else {
          storage.removeItem(LEADERBOARD_KEY);
        }
      } catch {
        storage.removeItem(LEADERBOARD_KEY);
      }
    }
  } catch {
    storageAvailable = false;
  }

  try {
    const rawSettings = storage.getItem(SETTINGS_KEY);
    if (rawSettings) {
      try {
        const parsed: unknown = JSON.parse(rawSettings);
        if (isSettingsPayload(parsed)) {
          muted = parsed.muted;
        } else {
          storage.removeItem(SETTINGS_KEY);
        }
      } catch {
        storage.removeItem(SETTINGS_KEY);
      }
    }
  } catch {
    storageAvailable = false;
  }

  return { leaderboard, muted, storageAvailable };
}

export function saveLeaderboard(
  entries: readonly LeaderboardEntry[],
  storage: KeyValueStorage | null = getBrowserStorage(),
): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(
      LEADERBOARD_KEY,
      JSON.stringify({ version: 1, entries: trimLeaderboard(entries) }),
    );
    return true;
  } catch {
    return false;
  }
}

export function saveMutedPreference(
  muted: boolean,
  storage: KeyValueStorage | null = getBrowserStorage(),
): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, muted }));
    return true;
  } catch {
    return false;
  }
}

export function resetBoothStorage(
  storage: KeyValueStorage | null = getBrowserStorage(),
): boolean {
  if (!storage) {
    return false;
  }
  let cleared = true;
  for (const key of [LEADERBOARD_KEY, SETTINGS_KEY]) {
    try {
      storage.removeItem(key);
    } catch {
      cleared = false;
    }
  }
  return cleared;
}

function getBrowserStorage(): KeyValueStorage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function isLeaderboardPayload(
  value: unknown,
): value is { readonly version: 1; readonly entries: unknown[] } {
  return (
    typeof value === "object" &&
    value !== null &&
    "version" in value &&
    value.version === 1 &&
    "entries" in value &&
    Array.isArray(value.entries)
  );
}

function isLeaderboardEntry(value: unknown): value is LeaderboardEntry {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (!("initials" in value) || !("score" in value) || !("achievedAt" in value)) {
    return false;
  }
  return (
    typeof value.initials === "string" &&
    validateInitials(value.initials) === null &&
    typeof value.score === "number" &&
    Number.isSafeInteger(value.score) &&
    value.score >= 0 &&
    typeof value.achievedAt === "number" &&
    Number.isSafeInteger(value.achievedAt) &&
    value.achievedAt >= 0
  );
}

function isSettingsPayload(
  value: unknown,
): value is { readonly version: 1; readonly muted: boolean } {
  return (
    typeof value === "object" &&
    value !== null &&
    "version" in value &&
    value.version === 1 &&
    "muted" in value &&
    typeof value.muted === "boolean"
  );
}