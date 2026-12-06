import { describe, expect, it } from "vitest";
import {
  DEFAULT_MUTED,
  insertLeaderboardEntry,
  loadBoothData,
  qualifiesForLeaderboard,
  rankLeaderboard,
  resetBoothStorage,
  saveLeaderboard,
  saveMutedPreference,
  trimLeaderboard,
  validateInitials,
  type KeyValueStorage,
  type LeaderboardEntry,
} from "../src/booth/leaderboard";
import {
  ACTIVE_GAME_IDLE_MS,
  ATTRACT_IDLE_MS,
  getInactivityAction,
} from "../src/booth/inactivity";

const LEADERBOARD_KEY = "draft-rush.leaderboard.v1";
const SETTINGS_KEY = "draft-rush.settings.v1";

class MemoryStorage implements KeyValueStorage {
  readonly values = new Map<string, string>();

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }

  removeItem(key: string) {
    this.values.delete(key);
  }
}

function entry(initials: string, score: number, achievedAt: number): LeaderboardEntry {
  return { initials, score, achievedAt };
}

describe("leaderboard policies", () => {
  it("orders by score, then earlier achievement, then initials", () => {
    expect(
      rankLeaderboard([
        entry("ZED", 500, 10),
        entry("ACE", 500, 10),
        entry("OLD", 500, 5),
        entry("TOP", 700, 20),
      ]).map(({ initials }) => initials),
    ).toEqual(["TOP", "OLD", "ACE", "ZED"]);
  });

  it("keeps only the five highest scores and does not displace an equal score earned earlier", () => {
    const entries = [
      entry("AAA", 100, 1),
      entry("BBB", 90, 2),
      entry("CCC", 80, 3),
      entry("DDD", 70, 4),
      entry("EEE", 60, 5),
    ];

    expect(qualifiesForLeaderboard(60, entries)).toBe(false);
    expect(qualifiesForLeaderboard(61, entries)).toBe(true);
    expect(trimLeaderboard([...entries, entry("FFF", 200, 6)])).toHaveLength(5);
    expect(insertLeaderboardEntry(entries, entry("FFF", 200, 6))[0]?.initials).toBe("FFF");
  });

  it("accepts three ASCII letters and rejects malformed or blocklisted initials", () => {
    expect(validateInitials("rsh")).toBeNull();
    expect(validateInitials("  ABC ")).toBeNull();
    expect(validateInitials("AB")).toBe("format");
    expect(validateInitials("A1C")).toBe("format");
    expect(validateInitials("ass")).toBe("blocked");
  });
});

describe("safe local booth storage", () => {
  it("persists and restores the ranked leaderboard and mute preference", () => {
    const storage = new MemoryStorage();
    const entries = [entry("ABC", 320, 4), entry("XYZ", 450, 3)];

    expect(saveLeaderboard(entries, storage)).toBe(true);
    expect(saveMutedPreference(false, storage)).toBe(true);
    expect(loadBoothData(storage)).toEqual({
      leaderboard: [entry("XYZ", 450, 3), entry("ABC", 320, 4)],
      muted: false,
      storageAvailable: true,
    });
    expect(storage.values.has(LEADERBOARD_KEY)).toBe(true);
    expect(storage.values.has(SETTINGS_KEY)).toBe(true);
  });

  it("recovers from corrupted JSON and drops invalid entries without throwing", () => {
    const storage = new MemoryStorage();
    storage.values.set(LEADERBOARD_KEY, "{broken");
    storage.values.set(SETTINGS_KEY, JSON.stringify({ version: 1, muted: "no" }));

    expect(loadBoothData(storage)).toEqual({
      leaderboard: [],
      muted: DEFAULT_MUTED,
      storageAvailable: true,
    });
    expect(storage.values.has(LEADERBOARD_KEY)).toBe(false);
    expect(storage.values.has(SETTINGS_KEY)).toBe(false);

    storage.values.set(
      LEADERBOARD_KEY,
      JSON.stringify({ version: 1, entries: [entry("ABC", 200, 1), { initials: "A1C" }] }),
    );
    expect(loadBoothData(storage).leaderboard).toEqual([entry("ABC", 200, 1)]);
  });

  it("fails safely when storage is blocked and clears only this app's keys on reset", () => {
    const blocked: KeyValueStorage = {
      getItem: () => { throw new Error("blocked"); },
      setItem: () => { throw new Error("blocked"); },
      removeItem: () => { throw new Error("blocked"); },
    };
    const storage = new MemoryStorage();
    storage.values.set("other-app", "keep");
    saveLeaderboard([entry("ABC", 100, 1)], storage);
    saveMutedPreference(false, storage);

    expect(loadBoothData(blocked).storageAvailable).toBe(false);
    expect(saveLeaderboard([], blocked)).toBe(false);
    expect(saveMutedPreference(true, blocked)).toBe(false);
    expect(resetBoothStorage(blocked)).toBe(false);
    expect(resetBoothStorage(storage)).toBe(true);
    expect(storage.values.get("other-app")).toBe("keep");
    expect(storage.values.has(LEADERBOARD_KEY)).toBe(false);
    expect(storage.values.has(SETTINGS_KEY)).toBe(false);
  });

  it("continues clearing the other booth key if one removal is blocked", () => {
    const storage = new MemoryStorage();
    storage.values.set(LEADERBOARD_KEY, "scores");
    storage.values.set(SETTINGS_KEY, "settings");
    const partiallyBlocked: KeyValueStorage = {
      getItem: (key) => storage.getItem(key),
      setItem: (key, value) => storage.setItem(key, value),
      removeItem: (key) => {
        if (key === LEADERBOARD_KEY) {
          throw new Error("blocked key");
        }
        storage.removeItem(key);
      },
    };

    expect(resetBoothStorage(partiallyBlocked)).toBe(false);
    expect(storage.values.has(LEADERBOARD_KEY)).toBe(true);
    expect(storage.values.has(SETTINGS_KEY)).toBe(false);
  });
});

describe("booth inactivity thresholds", () => {
  it("returns to attract at 30 seconds when not in an active series", () => {
    expect(getInactivityAction(ATTRACT_IDLE_MS - 1, false)).toBeNull();
    expect(getInactivityAction(ATTRACT_IDLE_MS, false)).toBe("attract");
  });

  it("resets active play at 45 seconds and ignores invalid elapsed time", () => {
    expect(getInactivityAction(ACTIVE_GAME_IDLE_MS - 1, true)).toBeNull();
    expect(getInactivityAction(ACTIVE_GAME_IDLE_MS, true)).toBe("reset-game");
    expect(getInactivityAction(-1, false)).toBeNull();
    expect(getInactivityAction(Number.NaN, true)).toBeNull();
  });
});