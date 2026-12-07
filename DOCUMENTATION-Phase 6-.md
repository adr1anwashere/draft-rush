# Phase 6: Playtests, hardening, and QA

**Status:** Partial verification complete; the Phase 6 quality gate remains open.
**Review date:** 2026-12-07

## Findings and usability updates

The reported first-time-player pain points and fixes are recorded in [`docs/playtests.md`](docs/playtests.md): role-counter arrows now explain which role wins, the current and round-by-round first picker are visible, and available counters to the coach's revealed hero are highlighted. The number of independent first-time testers and the count who completed a round unaided were not supplied, so the five-person study is not claimed complete.

The mobile verification screenshot exposed intrinsic-width clipping in the roster and role diagram at `375×812`. `src/styles.css` now allows the draft/grid children to shrink and lets the role list wrap; the replacement screenshot is [`docs/screens/phase-6-draft-guidance.png`](docs/screens/phase-6-draft-guidance.png).

## Reliability stress test

- Added and ran a deterministic Vitest stress test in `tests/playtest.test.ts` over 50 consecutive complete best-of-three sessions.
- Seeds: `20261207` through `20261256`. The test verifies series completion, 2–3 rounds per series, and no duplicate hero use by either side across rounds.
- Ten sessions include a player timeout resolved by the engine's seeded auto-pick. Every active-play iteration also checks an idle wait of 5 or 11 seconds remains below the 45-second reset threshold. Existing booth tests cover the 30-second attract and 45-second active-game boundaries.
- Result: all 50 sessions completed without a stuck state or invalid repeated pick. This is automated reliability evidence, not 50 human-played matches.

## Offline behavior

- Loaded the production build at `http://127.0.0.1:4174/` in Chrome, then disabled network access.
- The initial load recorded seven requests, all same-origin local assets (document, JavaScript, CSS, and self-hosted fonts). Offline, the pick timeout, seeded auto-pick, Normal coach response, and round result all completed. The request count stayed at seven, with no external or post-load requests.
- This confirms offline continuation in Chrome against a local production preview. The full planned Chrome/Safari/Firefox laptop-and-phone matrix is not complete.

## Security and privacy review

- Reviewed tracked application source and project documentation for secrets and personal information. No `.env*` files or obvious hard-coded secret assignments were found.
- No runtime network APIs or hard-coded remote URLs were found in `src/`. Game state and preferences remain local; only leaderboard/settings data use `localStorage`. No accounts, analytics, or trackers are present.
- `npm audit` reported zero vulnerabilities on 2026-12-07.
- The user-added `.gitignore` entries exclude `.idea/` and `.junie/`; both directories are untracked and are not part of this review or the closeout files.

## Verification

- `npm test`: 70 tests passed (including the 50-series stress test).
- `npm run lint`: passed.
- `npm run build`: passed, including strict TypeScript typecheck.
- `npm audit`: zero vulnerabilities.
- The mobile draft was rechecked at `375×812`; the hero grid fits its 347 px content width, and all five role names/arrows are visible in the replacement screenshot.
- See [`docs/playtests.md`](docs/playtests.md) for the dated stress and offline methods.

## Quality gate 6

- [ ] At least 4 of 5 first-time testers finish a round unaided; the required participant count and per-tester evidence are still missing.
- [x] 50 consecutive automated playthroughs complete without crashes or stuck states.
- [x] Offline continuation works after initial load with no post-load runtime requests in the production-preview network log.
- [x] The secrets and privacy review is recorded in `NOTES.md`.

Phase 6 is **not closed** until the first-time-user criterion is evidenced. The broader browser/device matrix is also still outstanding.