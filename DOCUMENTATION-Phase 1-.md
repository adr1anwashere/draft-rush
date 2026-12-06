# Phase 1 — Scaffold and rules engine

## Goal

Create the Vite, React, strict TypeScript scaffold and implement the core rules as pure TypeScript, with no game UI beyond a placeholder.

## Implemented

- Added the React/Vite app shell, strict TypeScript settings, ESLint, Vitest, GitHub Actions CI workflow, and shared WebStorm npm configurations for Dev, Test, and Build.
- Added all 12 blueprint heroes with unique shapes and colors, the five-role counter cycle, duel and round resolution, initiative tie-break, draft order, per-side Fearless-style lockout, seeded timeout picks, best-of-three state transitions, and scoring.
- Kept the engine independent of React and browser APIs. The seeded generator uses no `Math.random`.
- Added 28 tests across eight suites, including all 924 shared six-hero lockout sets and 250 generated asymmetric two-round histories.
- The UI is intentionally only a placeholder. The initial power values are all `3` and remain subject to Phase 2 balance tuning.

## Verification completed locally

- `npm ci` completed successfully.
- `npm test`: 28 tests passed.
- `npm run test:coverage`: engine line coverage `96.94%` (the threshold is 90%).
- `npm run lint`, `npm run typecheck`, and `npm run build` passed.
- `npm audit`: zero vulnerabilities.
- The local Vite page returned HTTP 200.
- The engine source has no React, browser API, or `Math.random` references.

## Provisional scoring interpretation

The blueprint sets a maximum 50-point time bonus but does not define its scaling. The current implementation awards that bonus linearly based on the total time remaining across the player's three picks. Confirm or tune this before Phase 2 balance decisions.

## Quality gate 1 status

- [x] Local lint, typecheck, tests, and build pass.
- [ ] GitHub Actions CI has passed; the workflow exists but has not been triggered from a push.
- [x] Engine line coverage exceeds 90%.
- [x] Lockout property tests pass.
- [x] Engine imports no React or browser APIs.
- [ ] Dev/Test/Build configurations have been run from WebStorm's toolbar; their XML is valid, but IDE execution is not yet confirmed.

The gate remains open until CI and WebStorm run configurations are verified. No Phase 1 completion is recorded in the blueprint progress tracker yet.

## Environment note

During `npm ci`, npm blocked the optional `fsevents` install script under its install-script policy. The build and local server worked, and `npm audit` found no vulnerabilities.