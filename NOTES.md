# Draft Rush notes

## Phase 0 setup status — 2026-12-06

Quality gate 0 is **passed** as of 2026-12-06. This record includes user-confirmed setup details; unknown details are left open rather than guessed. No personal location details or credentials are recorded here.

### Registration, rules, and eligibility

- Devpost: the user confirmed joining the hackathon; the registration date was not recorded.
- Official Rules: checked on 2026-12-06 at <https://cloud9.devpost.com/rules>.
- Eligibility: the user confirmed meeting the age-of-majority condition and supplied information for a country eligibility check. Based on that check, eligibility appears consistent with the published rules, subject to local law. The jurisdiction is intentionally not repeated in this public-project note.
- Prize terms: entrants outside the U.S. may be required to submit a W-8BEN. Winners are responsible for applicable taxes, prize-receipt or currency/banking fees, and any required reporting; withholding may apply.

### Tools and project setup

| Item | Confirmed status |
|---|---|
| JetBrains account | User confirmed access |
| WebStorm | Build `WS-263.7307.348` (built 2026-11-23); checked in About on 2026-12-06 |
| Air plugin | Version `263.7307.366-mac-arm64`; user confirmed enabled and checked version on 2026-12-06 |
| Junie | User confirmed `Junie by JetBrains` appeared in the agent selector and displayed “free”; the read-only WebStorm test completed without a trial/payment prompt. The actual output is recorded in `ai-workflow-log.md`; screenshot reviewed as suitable at `docs/screens/phase-0-setup.png` |
| Node.js / npm | Node.js `v26.12.1`; npm `12.2.2`; verified locally 2026-12-06 |
| Git | `2.50.1 (Apple Git-155)`; verified locally 2026-12-06 |
| GitHub | Public repository at <https://github.com/adr1anwashere/draft-rush>; `phase-0-setup` is the default branch and contains the seven approved setup files, including the root MIT `LICENSE`. Verified 2026-12-06; commit `54049deb910492d9c894aeb072b6ccdf86285216` |
| Vercel | User reports the project was created and gives <https://draft-rush-iota.vercel.app/> as its domain (reported 2026-12-06). The user reports the root returns Vercel `404 NOT_FOUND`; this is not a working game deployment, and the domain was not independently verified because the public fetch failed |
| Trial codes | Arrival date/status not recorded |

### Quality gate 0 evidence

- [x] Run the read-only Junie test task in WebStorm; the user confirmed it completed without a trial/payment prompt.
- [x] Record Junie's exact summary and add IDE screenshot evidence to the workflow log (`docs/screens/phase-0-setup.png`; reviewed 2026-12-06).
- [x] Publish the project files, including the MIT `LICENSE`, to the verified public repository at <https://github.com/adr1anwashere/draft-rush> (default branch `phase-0-setup`, commit `54049de`).
- [x] Prepare and publish the root MIT license with the user-approved holder label `Draft Rush`.
- [x] Add the required root `.gitignore` entries (`node_modules`, `dist`, `coverage`, `.env*`, `.idea/workspace.xml`, `.idea/shelf/`, and local junk).
- [x] Create the Vercel project and record its user-reported address: <https://draft-rush-iota.vercel.app/> (root currently reported as `404 NOT_FOUND`; not a playable demo).
- [x] Record WebStorm and Air versions, check dates, and the Vercel address.
- [x] Finish the Phase 0 workflow entry with actual tool use, an honest time estimate, and screenshot evidence.

The Devpost/rules/eligibility item is user-confirmed. All five Phase 0 quality gate items are now recorded complete; the Vercel domain is a project placeholder that currently returns `404 NOT_FOUND`, not a playable deployment.

## Phase 1 development — 2026-12-06 (complete)

- The Vite/React/strict-TypeScript scaffold and pure TypeScript rules engine are implemented on branch `phase-1-engine`; the game UI is still a placeholder.
- The Phase 1 baseline hero power was `3` for all 12 heroes. Early Phase 2 tuning temporarily set `Vector` and `Pulse` to `2`; the final measured candidate returns every hero to `3` and records its role/AI valuation in `docs/balance-report.md`.
- The blueprint caps the pick-time score at 50 per round but does not define its formula. The user approved a linear per-round bonus on 2026-12-06; after the 2026-12-07 timer update, picks allow 15 seconds in Rounds 1–2 and 12 seconds in Round 3. The bonus is `floor(50 × remaining player seconds / 45)` in Rounds 1–2 and `/ 36` in Round 3, rounded once per round.
- Local checks pass: 28 tests, `96.94%` engine line coverage, lint, strict typecheck, and production build. GitHub Actions CI passed on 2026-12-06 for commit `4b612c3` ([run](https://github.com/adr1anwashere/draft-rush/actions/runs/47600132726)). `npm audit` reports zero vulnerabilities.
- Installed app tool versions are recorded in `package.json` and `package-lock.json`: Vite `8.4.1`, React `19.3.1`, TypeScript `6.0.3`, Vitest `5.1.2`, and ESLint `10.16.0`.
- `npm ci` warned that the optional `fsevents` install script was blocked by npm's install-script policy. The production build and local Vite server both worked; no vulnerability was reported.
- The GitHub Actions workflow passed for commit `4b612c3`. The user confirmed that the shared WebStorm `Draft Rush — Dev`, `Draft Rush — Test`, and `Draft Rush — Build` configurations all ran successfully from the toolbar on 2026-12-06 after stopping the old Vite process and reloading the project. Quality gate 1 is complete.

## Phase 2 development — 2026-12-06 (complete)

- Easy, Normal, and Hard policies and the seeded simulation harness are implemented. The final candidate run covers 10,000 series per ordered policy pairing (90,000 total), seed `20261206`; exact pairings and hero metrics are in `docs/balance-report.md`.
- The final candidate uses power `3` for all heroes, combat role advantage `+0.5/-0.5`, and the selected `rotating-counter` order. Measured role and counter-pick AI valuation values are listed in the report. The final starter advantage is `4.05` points and hero rates are `45.93–53.98%`; all simulation balance targets pass. Historical alternating and earlier rotating-counter results remain labeled as such.
- The local-only browser harness passed a complete best-of-three smoke test, including Normal turns, lockouts, results, and a fresh seeded series. The user-reported role-aware 10-series retest was 5 player wins and 5 Normal wins; the method adapted to Normal's revealed hero and used an available matching or two-positions-away role when a preferred role was unavailable. The earlier random-choice 2–8 run is exploratory only.
- Final verification on 2026-12-06: `npm test` (44 tests), `npm run test:coverage` (96.79% engine line coverage), `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run simulate -- --seed=20261206 --series-per-pairing=10000` all pass. The simulation reproduces a `4.05`-point starter advantage and `45.93–53.98%` hero win-rate range. Phase 2 passed; implementation and report are in commit `5295726`.

## Phase 3 development — 2026-12-06 (complete; known visual limitation)

- The playable best-of-three, preparation screen, sticky role/counter cycle, and sticky Lock In action are deployed on the `phase-3-playable-v0` branch preview: <https://draft-rush-git-phase-3-playable-v0-random-team-name1.vercel.app/>. The deployed implementation commit is `44b3e26`.
- Verification recorded for the implementation: 50 tests, lint, explicit typecheck, and production build passed; browser checks covered the full flow and desktop, tablet, portrait-phone, and short-landscape layouts.
- User-reported physical-device result: iPhone XS matches remain playable in Chrome and Safari, with no important content clipped. Safari was reported issue-free; Chrome landscape still shows a white gap on the left. The gap is a known visual limitation and did not block gameplay.
- See `DOCUMENTATION-Phase 3-.md` for the quality-gate evidence and exact limitation. Its documentation commit `6a071ac` is published in the history of the `phase-5-polish` branch; the current branch preview is Phase 5.

## Phase 4 development — 2026-12-06 (gate passed; published with Phase 5)

- Added attract/ready/leaderboard screens, 30-second attract and 45-second active-series inactivity behavior, qualifying-score initials entry, a local top five, persisted mute preference, fullscreen control, and three-second operator reset.
- Leaderboard order is score descending; earlier achievement wins a tie, with alphabetical initials as the final deterministic fallback. An equal fifth-place score does not replace the existing entry.
- Initials are exactly three ASCII letters. The case-insensitive blocklist is a small, English-focused set of six obvious abusive/profane or extremist strings; it is intentionally not comprehensive. See `DOCUMENTATION-Phase 4-.md` for scope and limitations.
- Data uses versioned, namespaced `localStorage` keys and tolerates corrupt JSON, invalid entries, blocked storage, and partial reset failures. No account, analytics, or runtime network service was added. The sound preference is persisted; synthesized cues were added in Phase 5.
- Verification: `npm test` (61 tests), lint, strict typecheck/production build, and `git diff --check` passed. In the local production preview, a browser-automated best-of-three saved `RSH` (277 points), survived reload, then was cleared by the confirmed three-second operator reset; both Draft Rush storage keys were absent afterward. Idle thresholds, mute persistence, fullscreen, and a browser-level blocked-storage warning were also checked; `docs/screens/phase-4-attract.png` is the UI screenshot evidence.
- The user accepted the idle and leaderboard/reset evidence and delegated the blocked-storage decision, which was accepted based on the tests and browser check. The Phase 4 gate and tracker are marked passed; implementation commit `a6fa97b` is published as an ancestor of Phase 5 commit `9a3f2a4`, and the Phase 5 branch preview includes it (no separate Phase 4 deployment).

## Phase 5 polish — 2026-12-06 (gate passed; branch preview published)

- Added calm screen/duel motion, reduced-motion handling, local synthesized sound with a muted default, a keyboard-accessible how-to dialog, visible-text hero names for assistive technology, and a one-tab-stop arrow-key roster.
- Drafted `README.md`, `docs/devpost-description.md`, and `docs/methodology.md`; updated `docs/jetbrains-usage.md`. The Devpost copy remains a draft and points to the current branch preview; verify details and access again before submission.
- Verification: 66 tests, lint, strict typecheck, production build, and `git diff --check` passed. Lighthouse mobile snapshot on the draft screen scored 100 Accessibility and 100 Best Practices. Keyboard-only testing completed a full series and returned to preparation; the countdown was paused in the temporary browser tab to avoid automation latency.
- Reduced-motion emulation showed no screen, duel, or timer animation. Tested contrast ratios for text/accent tokens on ground/panel backgrounds ranged from 5.26:1 to 17.42:1; dark button text on cyan measured 12.28:1. Audio unit tests cover muted, successful, and unavailable Web Audio cases.
- `docs/screens/phase-5-how-to.png` is the local UI evidence. Lighthouse's non-gating SEO score was 80 due to invalid/missing `robots.txt` handling on the Vite development route; optional Agentic Browsing discovery files are not included.
- Phase 5 implementation and records are in public commit `9a3f2a4` on branch `phase-5-polish`; live preview: <https://draft-rush-git-phase-5-polish-random-team-name1.vercel.app/>. The preview was checked in a browser and displayed the ready screen, how-to dialog, and draft; no console errors appeared. GitHub reports the Vercel deployment succeeded. The separate production domain was not promoted. Phase 4 commit `a6fa97b` and Phase 3 documentation commit `6a071ac` are ancestors of this published branch.

## Phase 6 security and privacy review — 2026-12-07

- Reviewed tracked application source and project documentation for credentials and personal information. No `.env*` files or obvious hard-coded secret assignments were found; `.idea/` and `.junie/` are ignored by the root `.gitignore` and are not tracked.
- The `src/` tree contains no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, or hard-coded remote URL usage. The production offline check recorded seven initial same-origin local asset requests and no additional requests while offline; runtime game behavior is local.
- The only browser persistence is the app's local leaderboard and settings in `localStorage`; there are no accounts, analytics, or tracking. External hosting is used only to serve the site, not as a runtime game service.
- `npm audit` on 2026-12-07 reported zero vulnerabilities. The review did not inspect the ignored `.idea/` or `.junie/` contents for publication; neither directory is tracked or included in this closeout.

## Phase 6 timer and role-guidance follow-up — 2026-12-07

- The user requested 15 seconds per pick in Rounds 1 and 2, 12 seconds per pick in Round 3, and removal of the duplicate linear role-counter text from preparation and draft screens.
- The implementation uses the selected round duration for timer display, pick validation, timeout defaults, and per-round time-bonus normalization. The pentagon diagram remains above the roster; on short phones it scrolls normally rather than covering hero cards, while Lock In remains sticky.
- Verification: `npm test` (80 passing), `npm run lint`, and `npm run build` (including typecheck) passed. Local 375×812 browser inspection confirmed 15 seconds on the first pick, no duplicate role list, no chart/card overlap while scrolling, and no horizontal overflow.
- This follow-up remains local and unpublished; no commit or deployment was made. Phase 6's unaided-play tally and full browser/device matrix remain outstanding.