# Phase 1 — Scaffold and rules engine

## Goal

Create the Vite, React, strict TypeScript scaffold and implement the core rules as pure TypeScript, with no game UI beyond a placeholder.

## Implemented

- Added the React/Vite app shell, strict TypeScript settings, ESLint, Vitest, GitHub Actions CI workflow, and shared WebStorm npm configurations for Dev, Test, and Build.
- Added all 12 blueprint heroes with unique shapes and colors, the five-role counter cycle, duel and round resolution, initiative tie-break, draft order, per-side Fearless-style lockout, seeded timeout picks, best-of-three state transitions, and scoring.
- Kept the engine independent of React and browser APIs. The seeded generator uses no `Math.random`.
- Added 28 tests across eight suites, including all 924 shared six-hero lockout sets and 250 generated asymmetric two-round histories.
- The UI is intentionally only a placeholder. The Phase 1 baseline power values were all `3`; Phase 2's provisional balance candidate is documented separately.

## Verification completed locally

- `npm ci` completed successfully.
- `npm test`: 28 tests passed.
- `npm run test:coverage`: engine line coverage `96.94%` (the threshold is 90%).
- `npm run lint`, `npm run typecheck`, and `npm run build` passed.
- GitHub Actions CI passed for commit `4b612c3` ([run 47600132726](https://github.com/adr1anwashere/draft-rush/actions/runs/47600132726)).
- `npm audit`: zero vulnerabilities.
- The local Vite page returned HTTP 200.
- The engine source has no React, browser API, or `Math.random` references.

## Approved scoring interpretation

The blueprint sets a maximum 50-point time bonus per round but does not define its scaling. The Phase 1 baseline summed the player's remaining seconds across three 12-second picks (36 total) and awarded `floor(50 × remainingSeconds / 36)` once per round; the user approved this linear, per-round interpretation on 2026-12-06. Following the user's 2026-12-07 timer update, Rounds 1 and 2 allow 15 seconds per pick (45 total), while Round 3 allows 12 seconds per pick (36 total). The current bonus is normalized to each round's maximum (`floor(50 × remainingSeconds / 45)` in Rounds 1–2 and `/ 36` in Round 3), preserving the 50-point cap; it is not a series-wide bonus.

## Quality gate 1 status

- [x] Local lint, typecheck, tests, and build pass.
- [x] GitHub Actions CI has passed.
- [x] Engine line coverage exceeds 90%.
- [x] Lockout property tests pass.
- [x] Engine imports no React or browser APIs.
- [x] User confirmed running `Draft Rush — Dev`, `Draft Rush — Test`, and `Draft Rush — Build` successfully from WebStorm's toolbar on 2026-12-06, after stopping the stale Vite server and reloading the project.

Quality gate 1 is complete. The user confirmed that all three shared configurations succeeded from the WebStorm toolbar; the earlier duplicate-Vite message was resolved by stopping the existing server and reloading the project. The blueprint progress tracker is updated to record Phase 1 as passed.

## Environment note

During `npm ci`, npm blocked the optional `fsevents` install script under its install-script policy. The build and local server worked, and `npm audit` found no vulnerabilities.