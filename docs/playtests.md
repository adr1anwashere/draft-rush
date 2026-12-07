# Phase 6 playtest findings

## First-time-player feedback — 2026-12-07

The user reported two recurring usability issues from first-time players. The number of participants and per-tester observations were not provided, so this records the feedback themes without claiming a five-person study is complete.

1. **Role counters were hard to remember.** Players had trouble recalling `Guard → Striker → Assassin → Control → Scout → Guard` and which role beats the next. The draft already showed the sequence, but did not make the arrow meaning explicit.
2. **Opening pick priority was unclear.** Players could not tell whether they or the Normal coach opened each round under `rotating-counter`.

## Changes made

- Clarified the role diagram in the draft: each arrow means the role before it beats the next, with Scout looping back to Guard.
- Added a current-round `You Pick First` / `Coach Picks First` banner and an `R1` / `R2` / `R3` opener summary.
- Added a subtle `Counters Coach` label to available heroes that counter the coach's already-visible pick in the same slot.
- A `375×812` visual check exposed intrinsic-width clipping inside the roster even though the document width appeared correct. Constrained the draft/grid children to their available width and allowed the role cycle to wrap; the retest fits the hero grid within 347 px and shows all five roles and arrows.
- Captured the corrected mobile draft at [`docs/screens/phase-6-draft-guidance.png`](screens/phase-6-draft-guidance.png).

## Offline feedback

The user reports that browser offline checks had no issues. The browser/device matrix and exact offline procedure were not supplied, so that broader result remains user-reported. In an earlier Chrome development-server check at `375×812`, the game continued through the pick-timeout auto-pick and Normal coach response. Its 47 requests were all to `localhost:5173`; two local Inter font variant requests failed with `ERR_INTERNET_DISCONNECTED` after offline mode was enabled, and no external host appeared. This development-server check is not evidence of zero post-load requests.

## Reliability stress run — 2026-12-07

- Added a deterministic stress test in `tests/playtest.test.ts` that completes 50 consecutive best-of-three sessions with seeds `20261207` through `20261256`.
- The run completed all 50 sessions without a stuck state or illegal repeated hero pick. Ten sessions included a player timeout and the engine's seeded auto-pick; scripted active-play idle waits of 5 or 11 seconds remained below the reset threshold. Existing `tests/booth.test.ts` checks the 30-second attract and 45-second active-game boundaries.
- This is an automated session/engine reliability test, not 50 human-played matches or a five-person usability study.

## Production offline verification — 2026-12-07

- Loaded the current production build from the local preview at `http://127.0.0.1:4174/` in Chrome before disabling network access.
- The initial page load made seven requests, all to the same-origin local preview: the document, bundled JavaScript and CSS, and four self-hosted font files.
- With the browser offline, a pick timed out, the seeded auto-pick and Normal coach response completed, and the round result rendered. The network request list remained at seven entries; no post-load or external requests were recorded.
- This verifies offline continuation in Chrome on a local production preview. It does not complete the planned Chrome/Safari/Firefox laptop-and-phone matrix.

## Verification

- Draft UI and engine regression tests cover both opening-side messages, all three round openers using the seeded engine order, explicit role-arrow guidance, and counter labels only when a coach pick is visible.
- The 50-series stress test and production offline evidence are recorded above; final project-wide check totals are recorded in `DOCUMENTATION-Phase 6-.md` after verification.
- At `375×812`, the corrected draft displays the compact role sequence, current first-picker banner, and `R1` / `R2` / `R3` opener summary without clipped roster content.