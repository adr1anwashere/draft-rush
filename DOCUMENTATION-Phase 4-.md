# Phase 4 — Attract, results, leaderboard, and booth behavior

## Goal

Add the booth-ready attract/reset flow, local top-five scores, three-letter initials, mute/fullscreen controls, and safe operator reset without introducing accounts, analytics, or runtime network calls.

## Implemented

- Added an attract screen that appears after 30 seconds outside active play. A tap or keypress returns to preparation; active series reset to a fresh attract screen after 45 seconds without player input.
- Added a local top-five leaderboard and a qualifying-score initials form. Initials are trimmed, uppercased, and limited to three ASCII letters.
- Added a small case-insensitive blocklist of six obvious abusive/profane or extremist three-letter strings (`ASS`, `FAG`, `FUC`, `FUK`, `KKK`, `WTF`). This is a limited English-focused filter, not comprehensive moderation; blocked players can enter different initials.
- Added persisted sound preference and fullscreen controls. The app was silent at Phase 4 closeout; Phase 5 later added synthesized audio cues.
- Added a three-second hold on the Draft Rush logo to open a confirmation dialog. Confirming clears only Draft Rush's leaderboard and settings keys and returns to attract.
- Namespaced and versioned the local-storage records. Invalid JSON, invalid entries, unavailable storage, and partial reset failures are handled without crashing; no external storage or network service is used.

## Decisions

- Sort scores descending. Equal scores retain the earlier achieved entry; initials sort alphabetically only as a deterministic fallback when timestamps also match. A new score equal to the fifth-place cutoff does not displace the existing entry.
- Keep the initials blocklist small and explicit to reduce false positives; it does not claim coverage of every language, spelling variation, or offensive term.
- Store only initials, score, timestamp, and the sound preference in browser `localStorage`.

## Verification

- `npm test`: 61 tests passed, including leaderboard ordering/cutoff, initials validation, storage persistence/corruption/blocking, partial reset, attract and active-game thresholds, and screen markup.
- `npm run lint`, `npm run typecheck`, `npm run build`, and `git diff --check`: passed.
- In the local production preview, a browser-automated complete best-of-three reached score entry, saved `RSH` with 277 points, displayed it on the leaderboard, and retained it after reload. A three-second logo hold opened reset confirmation; confirming removed the entry and both app-owned storage keys and returned to attract.
- Browser checks also confirmed the 30-second return to attract, 45-second active-game reset, mute preference persistence, and fullscreen toggle. The idle timers were accelerated with a controlled browser clock; the operator hold used its real three-second duration.
- A browser-level blocked-storage simulation made the `localStorage` getter throw during a settings update; the app remained on attract and displayed the non-persistence warning. The page was reloaded afterward to restore normal browser storage access.
- Evidence screenshot: `docs/screens/phase-4-attract.png` (local attract screen; no personal information visible).
- The complete series-to-score-to-reset flow was browser-automated, not human-played. Corrupted JSON is covered by injected unit tests; blocked storage is covered by injected tests and the local getter-throw simulation, not by changing browser privacy settings.

## Quality gate 4 status

- [x] Idle 30-second attract and 45-second active-game reset verified; user accepted the local browser evidence on 2026-12-06.
- [x] Local leaderboard persistence/corruption recovery and operator reset verified; user accepted the test evidence on 2026-12-06.
- [x] Blocked-storage behavior verified by injected failures and a browser-level getter-throw simulation; accepted by the agent under the user's delegation on 2026-12-06.

Phase 4 passed its quality gate on 2026-12-06. The user accepted the first two evidence items and delegated the blocked-storage decision to the agent, which accepted it based on the unit and browser checks. Implementation commit `a6fa97b` is published as an ancestor of `phase-5-polish` commit `9a3f2a4`; the Phase 5 branch preview includes it, but Phase 4 had no separate deployment.