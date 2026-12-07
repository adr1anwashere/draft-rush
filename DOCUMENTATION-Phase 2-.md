# Phase 2 — AI coach and balance simulation

## Goal

Implement Easy, Normal, and Hard policies behind one seeded interface; run reproducible policy-pairing simulations; tune hero powers toward the blueprint's balance targets.

## Implemented

- Easy chooses a seeded random available hero.
- Normal prioritizes the measured role-counter and role-specific draft valuation, with a seeded 12% mistake chance.
- Hard scores the current pick, remaining picks in the round, and future lockout value using a lightweight lookahead.
- The simulator evaluates all nine ordered pairings of Easy, Normal, and Hard, reporting series outcomes, hero pick/win rates, starter/non-starter round rates, and average series length.
- Player and coach maintain separate deterministic random streams, so one policy's random draw count cannot shift the other side's stream.
- The engine offers experimental pick orders for simulation; `rotating-counter` is now the selected default, while the original `alternating` order remains available for comparison.
- AI and simulation tests cover seeded repeatability, available picks, Normal counter-picking, Hard lockout legality, invalid inputs, and report totals.

## Current candidate and verification

- Final hero powers are `3` for all 12 heroes; combat role advantage is `+0.5/-0.5`, with the Guard → Striker → Assassin → Control → Scout → Guard cycle preserved. AI draft valuation settings and the role/counter-pick biases are recorded in `docs/balance-report.md`.
- The final reproducible report uses seed `20261206`, 10,000 series per ordered pairing, and 90,000 total series. Starter advantage is `4.05` points; hero rates range `45.93–53.98%`, meeting both balance targets. The original alternating-order result remains documented as historical.
- `npm test`: 44 tests pass; `npm run test:coverage`: engine line coverage is `96.79%`. `npm run lint`, `npm run typecheck`, and `npm run build` pass.
- The local browser harness has passed a complete best-of-three smoke test, including Normal turns, lockouts, results, and a fresh seeded series.
- An initial user-reported 10-series run used random hero choices (player 2, Normal 8); this is exploratory only.
- The user-reported role-aware retest covered 10 complete series (player 5, Normal 5). The user chose after seeing Normal's reveal and, when a preferred role was unavailable, matched the opposing role or chose two positions away. The method and tally are self-reported; Normal lost five series.
- The final simulation shows Normal beating Easy in both policy positions. The user-reported role-aware human-play check is 5–5; the earlier random 2–8 run remains exploratory only.

## Approved time-bonus interpretation carried from Phase 1

The user approved a linear per-round time bonus on 2026-12-06. Following the 2026-12-07 timer update, each pick allows 15 seconds in Rounds 1 and 2 and 12 seconds in Round 3. The current score normalizes remaining player pick time to the round's available maximum (45 seconds in Rounds 1–2, 36 seconds in Round 3) and awards `floor(50 × remainingSeconds / roundMaximum)` once per round, preserving a 50-point cap.

## Quality gate 2 status

- [x] Every hero's win rate is within 45–55% (45.93–53.98% in the final 90,000-series run).
- [x] The starter's advantage is below 5 percentage points under the selected `rotating-counter` order (4.05 points in the final run).
- [x] Normal beats Easy and loses sometimes to role-aware human play; the user-reported 10-series retest was 5–5, and the random-choice 2–8 run is exploratory only.
- [x] The simulation is reproducible and the report is committed. The recorded command reproduces the results; implementation and report are in commit `5295726`.
- [x] AI policy and simulation checks pass (`npm test`: 44 tests; engine line coverage 96.79%; lint, typecheck, and build pass, 2026-12-06).

The Phase 2 quality gate passed on 2026-12-06. The implementation and reproducible report are committed as `5295726`, and the progress tracker records that commit.