# Phase 6: Playtests, hardening, and QA

**Status:** Partial verification complete; the Phase 6 quality gate remains open.
**Review date:** 2026-12-07

## Findings and usability updates

The earlier first-time-player pain points and fixes are recorded in [`docs/playtests.md`](docs/playtests.md): role-counter arrows now explain which role wins, the current and round-by-round first picker are visible, and available counters to the coach's revealed hero are highlighted. Five respondents (A–E) have now supplied additional shared feedback; individual observations and the count who completed a round unaided are still not supplied, so the 4-of-5 completion criterion remains unverified.

The mobile verification at `375×812` exposed intrinsic-width clipping in the roster and role diagram. `src/styles.css` now allows the draft/grid children to shrink and keeps the pentagon diagram within the roster width. The refreshed evidence image shows the requested five-role pentagon cycle in the tutorial: [`docs/screens/phase-6-draft-guidance.png`](docs/screens/phase-6-draft-guidance.png).

The A–E follow-up adds a four-step illustrated tutorial, softened counter labels, and mobile spacing/fullscreen handling. The hero roster now uses the requested explicit 4×3 order and the original distinct simple emblems without additional role frames; role information remains in each card's text. The role guidance uses the requested pentagon cycle, Guard → Striker → Assassin → Control → Scout → Guard. Following the user's 2026-12-07 request, the pick timer is 15 seconds in Rounds 1 and 2 and 12 seconds in Round 3; the per-round time bonus scales to the available 45- or 36-second maximum to preserve its 50-point cap. The compact linear counter strip has been removed from preparation and draft screens in favor of the pentagon diagram. On short phones, the full-size pentagon scrolls normally rather than covering hero cards; the Lock In action remains sticky. Fullscreen uses standard or WebKit APIs when available and disables the control with an explicit unavailable label otherwise.

## Reliability stress test

- Added and ran a deterministic Vitest stress test in `tests/playtest.test.ts` over 50 consecutive complete best-of-three sessions.
- Seeds: `20261207` through `20261256`. The test verifies series completion, 2–3 rounds per series, and no duplicate hero use by either side across rounds.
- Ten sessions include a player timeout resolved by the engine's seeded auto-pick. Every active-play iteration also checks an idle wait of 5 or 11 seconds remains below the 45-second reset threshold. Existing booth tests cover the 30-second attract and 45-second active-game boundaries.
- Result: all 50 sessions completed without a stuck state or invalid repeated pick. This is automated reliability evidence, not 50 human-played matches.

## Offline behavior

- Loaded the production build at `http://127.0.0.1:4174/` in Chrome, then disabled network access.
- The initial load recorded seven requests, all same-origin local assets (document, JavaScript, CSS, and self-hosted fonts). Offline, the pick timeout, seeded auto-pick, Normal coach response, and round result all completed. The request count stayed at seven, with no external or post-load requests.
- Follow-up check on the rebuilt production preview at `http://127.0.0.1:4175/`: loaded the page at `375×812` and awaited all four font faces online, including Inter 600, before disconnecting. Eight same-origin asset requests completed successfully; offline Start Game and player pick/lock added no requests.
- The four-step guide was navigated forward and backward offline at `375×812`; its final Start Game action opened the draft without a network request.
- This follow-up exercised Chrome viewport emulation, not a physical phone. iOS fullscreen behavior is feature-detected and is not claimed as physically retested.
- This confirms offline continuation in Chrome against a local production preview. The full planned Chrome/Safari/Firefox laptop-and-phone matrix is not complete.

## Security and privacy review

- Reviewed tracked application source and project documentation for secrets and personal information. No `.env*` files or obvious hard-coded secret assignments were found.
- No runtime network APIs or hard-coded remote URLs were found in `src/`. Game state and preferences remain local; only leaderboard/settings data use `localStorage`. No accounts, analytics, or trackers are present.
- `npm audit` reported zero vulnerabilities on 2026-12-07.
- The user-added `.gitignore` entries exclude `.idea/` and `.junie/`; both directories are untracked and are not part of this review or the closeout files.

## Verification

- `npm test`: 80 tests passed (including the 50-series stress test and follow-up UI/fullscreen/timer coverage).
- `npm run lint`: passed.
- `npm run build`: passed, including strict TypeScript typecheck.
- `npm audit`: zero vulnerabilities.
- The mobile draft was rechecked at `375×812`; the hero grid fits its 347 px content width, and all five role names/arrows are visible in the replacement screenshot.
- Earlier follow-up viewport checks at `375×812` and `812×375` found no horizontal overflow. After removing the linear strip, a current `375×812` check confirms the full-size pentagon scrolls normally without covering hero cards, with Lock In remaining sticky and reachable.
- Fullscreen API detection/fallback behavior is unit-tested. A real iPhone fullscreen check was not performed; browser/device-matrix work remains open.
- See [`docs/playtests.md`](docs/playtests.md) for the dated stress and offline methods.

## Quality gate 6

- [ ] At least 4 of 5 first-time testers finish a round unaided; five respondents (A–E) are confirmed, but per-tester unaided completion evidence is still missing.
- [x] 50 consecutive automated playthroughs complete without crashes or stuck states.
- [x] Offline continuation works after initial load with no post-load runtime requests in the production-preview network log.
- [x] The secrets and privacy review is recorded in `NOTES.md`.

Phase 6 is **not closed** until the first-time-user criterion is evidenced. The broader browser/device matrix is also still outstanding.