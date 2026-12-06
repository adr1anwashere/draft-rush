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

## Phase 1 development — 2026-12-06 (verification in progress)

- The Vite/React/strict-TypeScript scaffold and pure TypeScript rules engine are implemented on branch `phase-1-engine`; the game UI is still a placeholder.
- Initial hero power is `3` for all 12 heroes, within the blueprint's placeholder range; balance tuning is deferred to Phase 2. The roster follows the blueprint's explicit role assignments, with distinct shapes and colors.
- The blueprint caps the pick-time score at 50 but does not define its formula. The current provisional implementation scales that bonus linearly across the player's remaining seconds on all three picks; confirm or tune this in Phase 2.
- Local checks pass: 28 tests, `96.94%` engine line coverage, lint, strict typecheck, and production build. `npm audit` reports zero vulnerabilities.
- Installed app tool versions are recorded in `package.json` and `package-lock.json`: Vite `8.4.1`, React `19.3.1`, TypeScript `6.0.3`, Vitest `5.1.2`, and ESLint `10.16.0`.
- `npm ci` warned that the optional `fsevents` install script was blocked by npm's install-script policy. The production build and local Vite server both worked; no vulnerability was reported.
- The GitHub Actions workflow exists but has not run in CI. Shared WebStorm npm configurations exist under `.run/` and are XML-valid, but their toolbar execution has not been verified in WebStorm. Quality gate 1 remains open until those checks and the public diff review are complete.