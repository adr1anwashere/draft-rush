# Phase 6 playtest findings

## First-time-player feedback — 2026-12-07

The initial report covered two recurring first-time-player issues, but did not identify participant count or per-tester outcomes. The later A–E report below supplies a five-respondent count and additional themes, but still does not establish how many completed a round unaided.

1. **Role counters were hard to remember.** Players had trouble recalling `Guard → Striker → Assassin → Control → Scout → Guard` and which role beats the next. The draft already showed the sequence, but did not make the arrow meaning explicit.
2. **Opening pick priority was unclear.** Players could not tell whether they or the Normal coach opened each round under `rotating-counter`.

## Changes made

- Clarified the role diagram in the draft: each arrow means the role before it beats the next, with Scout looping back to Guard.
- Added a current-round `You Pick First` / `Coach Picks First` banner and an `R1` / `R2` / `R3` opener summary.
- Added a subtle `Counters Coach` label to available heroes that counter the coach's already-visible pick in the same slot.
- A `375×812` visual check exposed intrinsic-width clipping inside the roster even though the document width appeared correct. Constrained the draft/grid children to their available width and kept the pentagon diagram within the roster; the retest fits the hero grid within 347 px and shows all five roles and arrows.
- Captured the pentagon role-counter diagram in the tutorial at `375×812`: [`docs/screens/phase-6-draft-guidance.png`](screens/phase-6-draft-guidance.png). The mobile draft width and scroll checks are recorded below.

## Follow-up feedback A–E — 2026-12-07

The user supplied feedback from five respondents, labeled A–E. The notes below record shared themes; there is no per-person mapping or unaided-completion tally, so this does not by itself prove that four of five testers completed a round without help.

1. **Role matchups should be faster to scan.** The user clarified that the desired role diagram is a pentagon cycle, not a matchup matrix: Guard → Striker → Assassin → Control → Scout, with Scout looping back to Guard. The arrows show which role beats the next; the diagram is used in the draft and tutorial.
2. **The guide needs a procedure, not a static list.** Replace the brief guide with four illustrated, navigable steps: objective, role-cycle reading, turn order/timer, and round result/No-Repeat rules. Keep Skip, Previous, and Next controls, and start only on the final `Start Game` action.
3. **Roster scanning and role identity need stronger grouping.** The first follow-up grouped heroes by role and added role-specific SVG frames. The user later requested restoring the original simple, distinct emblems and fixing a specific desktop 4×3 order: Prism, Nova, Comet, Bastion / Vector, Shard, Fang, Monolith / Pulse, Orbit, Echo, Weave. Role identity remains explicit in each card's text. Use `WON` wording in round/series results.
4. **Mobile spacing and fullscreen need clearer behavior.** Give controls and cards more breathing room on narrow screens, keep the role guidance and Lock In action sticky while scrolling, and hide the transformed decorative arena background that expanded the shell's internal scroll width. Use standard and WebKit fullscreen APIs when present; if the phone browser does not expose a page-fullscreen API, disable the control and label fullscreen as unavailable rather than pretending fullscreen began.
5. **Timer and counter emphasis.** The initial follow-up retained 12 seconds per pick because the approved scoring formula used 36 seconds across three picks. The user's later 2026-12-07 request supersedes that decision: Rounds 1 and 2 now allow 15 seconds per pick and Round 3 12 seconds; the time bonus scales to each round's available total to keep its cap at 50. Keep the contextual counter cue after the coach's role is visible, but reduce its green treatment to a muted outlined label.

These are implementation decisions based on the provided themes, not a claim that the respondents retested or approved the revised UI.

## Follow-up verification — 2026-12-07

- `npm test`: 80 tests passed; `npm run lint` and `npm run build` (including strict typecheck) passed.
- At `375×812` and `812×375`, the rendered page width matched the viewport. After scrolling, the role/counter strip stayed near the shell top and Lock In stayed inside the viewport.
- The later timer/diagram follow-up removes the text strip and lets the full-size pentagon scroll normally on short phones so it does not cover hero cards; Lock In remains sticky. At `375×812`, the scrolled diagram and hero grid do not overlap and the page has no horizontal overflow.
- Offline check used the local production preview. All eight document, bundle, stylesheet, favicon, and font requests completed from the local origin before disconnecting; a subsequent pick/lock did not increase the request count.
- On the offline `375×812` view, navigated through all four tutorial steps, returned with Previous, and used the final Start Game action to open the draft.
- Fullscreen standard/WebKit fallback and unsupported-browser state are unit-tested; iPhone fullscreen has not been physically retested. The broader Chrome/Safari/Firefox laptop-and-phone matrix is incomplete.
- At the time of this initial follow-up, the 12-second timer was retained pending approval of a scoring-rule revision. The later user-approved timer schedule is 15 seconds in Rounds 1–2 and 12 seconds in Round 3; its 50-point bonus is normalized to 45 or 36 possible seconds, respectively. Counter highlighting remains a subdued outlined label after the coach's pick becomes visible.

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
- Follow-up coverage checks the accessible five-role pentagon cycle, exact 12-hero roster order, simple per-hero emblems, four tutorial steps, winner wording, and standard/WebKit fullscreen feature detection.
- The 50-series stress test and production offline evidence are recorded above; final project-wide check totals are recorded in `DOCUMENTATION-Phase 6-.md`.
- At `375×812`, the corrected draft displays the pentagon role-counter diagram, current first-picker banner, and `R1` / `R2` / `R3` opener summary without clipped roster content.