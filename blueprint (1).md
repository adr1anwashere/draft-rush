# blueprint.md: Draft Rush

> Plan for the **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026**. Category 3 (Event Mini Game) plus the optional **AI-Powered Workflow Story** bonus.
> Read with `agent.md`, `visual-guidelines.md`, and `ai-workflow-log.md`. Every phase ends in a **quality gate**. No gate passed, no next phase.
> Deadline: **Jan 13, 2027, 2:00am GMT+7**. Treat **Jan 12, evening** as the real deadline.

---

## 1. Product brief

**Draft Rush** is a 90-second strategy game for a Cloud9 booth. You play a best-of-three against an **AI coach**. Each round you draft a team of three heroes from a roster of original geometric heroes, against a short timer. Heroes you have already used are locked out of later rounds (a Fearless-style rule), so you must plan ahead. A quick animation resolves the match, and a short **coach's note** explains why you won or lost. A local leaderboard keeps score.

- **Audience:** fans and visitors at a booth or event, plus the Cloud9 and JetBrains judges.
- **Real problem it addresses:** booths need something instantly understandable, quick (queue-friendly), fun to watch, and connected to how coaches think. Drafting is one of the core skills of competitive team games, and most people never get to practice it.
- **Where it lives:** a browser game, hosted free on Vercel, playable on a laptop or touch screen, and working offline after the first load.
- **No accounts, no backend, no tracking, no paid services.**

### Success metrics (defined now, measured in Phase 6)

| Metric | Target |
|---|---|
| Time to learn the rules | 4 of 5 first-time testers complete a round unaided |
| Session length | 75 to 100 seconds for a full best-of-three |
| Balance | Every hero's pick win rate within 45-55% under simulation (must stay within 40-60%) |
| Reliability | 50 consecutive playthroughs with zero crashes or stuck states |
| Engine test coverage | At least 90% of engine lines |
| Load | Playable within 2 seconds on a typical laptop |

### Non-goals
Accounts, online multiplayer, a backend or database, real esports data (optional per the rules, not needed), recreating any Riot Games content, payments, and native apps.

---

## 2. Hackathon requirements checklist

| Requirement (from the rules) | Plan | Done |
|---|---|---|
| Public repo on GitHub with all source, assets, and instructions to run | `draft-rush` public repo, README with run steps | [ ] |
| Open-source license file at the repo root | `LICENSE` (MIT) | [ ] |
| Built with at least one JetBrains tool | WebStorm plus Air plus Junie, used for real | [ ] |
| Commit `.idea`, `.junie`, or `.air` as supporting evidence | Committed after a secrets check (see `agent.md` section 7) | [ ] |
| Working demo link | `https://<project>.vercel.app` (name recorded in `NOTES.md`) | [ ] |
| Text description: features, which JetBrains tools were used, and what each did | `docs/devpost-description.md` and `docs/jetbrains-usage.md` | [ ] |
| Methodology write-up: approach and how it solves the category's problem | `docs/methodology.md` (includes the balance simulation) | [ ] |
| Demo video, up to 3 minutes, public on YouTube, showing the project working | Phase 8 | [ ] |
| Choose the one category | Category 3: Event Mini Game | [ ] |
| Bonus (optional): link to a case study or short video | `docs/ai-case-study.md` built from `ai-workflow-log.md`, plus a public URL | [ ] |
| Original names, art, and assets if inspired by a Riot title; follow Riot's developer policies | See `agent.md` section 6 | [ ] |
| Eligibility and prize terms | Read the Official Rules for your country (Phase 0) | [ ] |

---

## 3. Judging map

| Criterion | What we deliver | Evidence |
|---|---|---|
| **Technological Implementation** (skilled use of JetBrains tools, non-trivial work) | A tested rules engine, a seeded simulation harness, three AI policies, a state machine, kiosk behavior; run configs, test runner, debugger, inspections, refactors in WebStorm; agent work reviewed through Air and Junie | Test results, simulation report, `.idea`/`.junie`/`.air`, `docs/jetbrains-usage.md`, screenshots |
| **Design** (complete, coherent product) | Attract screen, draft, round result, series result, leaderboard, sound, accessibility, a consistent Neon arena system | The live game, `visual-guidelines.md` |
| **Potential Impact** (credible case for a real audience) | A booth-ready format (90 seconds, 10-second learning curve, spectator friendly) that teaches draft thinking | Playtest notes (5 testers), video |
| **Quality of the Idea** | A Fearless-style, lane-counter drafting game with a coach's note, not another reflex game | Video, write-up |
| **Presentation** | A clear 3-minute video: problem, play, proof (balance numbers), tools, close | The YouTube video |

---

## 4. Locked decisions

| Area | Decision |
|---|---|
| Category | 3: Event Mini Game, plus the AI workflow bonus |
| IDE and agents | **WebStorm**, with the **Air** plugin and **Junie** (other agents through Air if available); no work in other IDEs for committed code |
| Stack | Vite, React, TypeScript (strict); **no game engine** |
| Rules | Pure TypeScript engine in `src/engine/` with seeded randomness, tested with Vitest |
| Runtime AI | **None.** The coach's note and the opponent are deterministic code. No API keys, no network calls |
| Persistence | `localStorage` only (local leaderboard and settings) |
| Hosting | Vercel (free) |
| Look | Neon arena (see `visual-guidelines.md`) |
| Fonts and assets | Self-hosted fonts (`@fontsource`), all art drawn in code (SVG), sounds synthesized with WebAudio; nothing fetched at runtime |
| Cost | $0. No paid services |
| License | MIT |

### Decisions to confirm (the agent asks before changing these)
1. **Rule name.** The mockup says "Fearless." That is a generic esports drafting term, but it may be a Riot-adjacent label. Default for the UI: **"Fearless rule"** as in the mockup unless you prefer **"No-Repeat rule"**. Use "Fearless-style" in the write-up either way.
2. **Roster size is 12, not 8.** With three picks per side per round, a best-of-three, and lockouts, eight heroes cannot work (section 5). The mockup's Elements board shows eight; four more are added in Phase 3.

---

## 5. Game design (proposed defaults, confirmed and tuned in Phases 1 and 2)

**Roles and the counter cycle** (each role beats the next, loses to the previous):
Guard beats Striker beats Assassin beats Control beats Scout beats Guard. Other pairings are neutral.

**Roster (12, working names; shape, color, and role must each be distinct):**

| Hero | Role | Shape | Color |
|---|---|---|---|
| Prism | Striker | triangle | `#22E3FF` |
| Nova | Striker | four-point star | `#FFF27A` |
| Comet | Striker | bolt (new) | `#CFE8FF` |
| Bastion | Guard | hexagon | `#FFB020` |
| Monolith | Guard | slab | `#FF6B3D` |
| Shard | Assassin | diamond | `#FF3CAC` |
| Fang | Assassin | crescent (new) | `#FF4D5E` |
| Orbit | Control | ring | `#A98BFF` |
| Echo | Control | double ring | `#2EF2B0` |
| Weave | Control | cross (new) | `#FFC9A3` |
| Vector | Scout | chevron | `#B6FF3B` |
| Pulse | Scout | pentagon (new) | `#4D9BFF` |

Each hero has a hidden **power** value from 1 to 5 (placeholders, tuned by the simulation).

**A duel:** each side's hero in the same slot face off. Score = power + role bonus (+2 if the role beats the opponent's, -2 if it loses, 0 if neutral). Higher wins; equal is "Even."
**A round:** three duels (slot 1 vs 1, 2 vs 2, 3 vs 3). More duel wins takes the round. If duels are tied, the side that drafted first that round wins (initiative).
**The draft:** the starter alternates each round (you, AI, you) and keeps initiative on tied rounds. Under the adopted `rotating-counter` order, the starter picks first in two slots and second in one of slots 2 or 3; that counter slot is selected deterministically from the series seed and round number. Picks alternate within each slot, so both sides draft one hero for the duel. The other side picks second in the remaining two slots. **15 seconds per pick in Rounds 1 and 2; 12 seconds per pick in Round 3**; on timeout the game auto-picks a random available hero and flags it. The user approved the order on 2026-12-06 after seeded simulation and requested the round-specific timer on 2026-12-07.
**Lockout (Fearless-style):** a hero you used in a round is locked for you in later rounds. Within a round, a hero picked by either side is unavailable to the other. Twelve heroes always leave at least three picks available (a test must prove this).
**A series:** best of three. Show the pips and, where it fits, the final round's reveal.
**Scoring (placeholders):** +100 per duel win, +40 per even duel, +150 per round win, +300 for the series, +100 for a perfect round (three duel wins), plus a per-round time bonus normalized to the round's maximum pick time: `floor(50 × total player seconds remaining across three picks / 45)` in Rounds 1–2 and `/ 36` in Round 3. It is capped at 50 and rounded down once per round; the round-specific timer schedule was requested on 2026-12-07.
**The AI coach:** three policies behind one interface. *Easy* (random), *Normal* (counter-greedy, power-aware, with occasional mistakes), *Hard* (looks ahead at its own lockouts and remaining slots). The booth default is Normal. Easy and Hard are Should-have.
**The coach's note:** built from templates using the duel results and a few stats. No language model at runtime.
**Booth behavior:** attract screen after 30 seconds idle; the game resets after 45 seconds of inactivity mid-game; tap or any key to start; large touch targets; a mute button; a fullscreen button; the leaderboard stores the local top 5 with 3-letter initials (with a small blocklist); a long press (3 seconds) on the logo opens operator reset. No accounts, no scrolling.

---

## 6. Architecture

```
src/
  engine/     pure TypeScript: heroes.ts, roles.ts, duel.ts, round.ts, series.ts, lockout.ts, scoring.ts, rng.ts, coachNote.ts
  ai/         policies: easy.ts, normal.ts, hard.ts (all take state + seeded rng, return a pick)
  ui/         React components: screens, HeroCard, Slot, TimerRing, Pips, Leaderboard, Stage
  content/    strings.ts (all copy), heroes data
  audio/      synth.ts (WebAudio blips, mute)
  state/      reducer and the screen state machine
sim/          run.ts (seeded batch simulation), report output in docs/
tests/        engine and AI tests
docs/         methodology.md, jetbrains-usage.md, devpost-description.md, ai-case-study.md, playtests.md
.idea/ .junie/ .air/   committed evidence (after review)
```

Principles: the engine knows nothing about React or the browser; randomness always comes from an injected, seeded generator (never `Math.random` in the engine); the UI only reads state and dispatches actions; every rule has a test.

---

## 7. Risk register

| Risk | Likelihood | Impact | Mitigation | Phase |
|---|---|---|---|---|
| Not using JetBrains tools deeply enough | Medium | High | Do all work in WebStorm and Air, use run configs, test runner, debugger, inspections, refactors; log and screenshot as you go | All |
| Lockout rule leaves too few heroes | High (if 8 heroes) | High | Roster of 12; a property test | 1 |
| The game is unbalanced or solved by one hero | High | High | Seeded simulation, tune powers, publish the report | 2 |
| Rules too complex to learn in 10 seconds | Medium | High | Show "Beats X" on every card, the role-counter pentagon, a one-screen how-to, user tests | 3, 6 |
| Riot IP or trademark issues | Low | High | Original names and art, no Riot terms or logos, check the rules | All |
| Secrets or personal info in `.idea`, `.junie`, `.air` | Medium | High | Review before every commit, ignore workspace files | 0, all |
| Time lost to busy weeks | High | High | Scope tiers, short phases, a playable build by Dec 18, a freeze on Jan 6 | All |
| Free-tier limits or trial codes arriving late | Medium | Medium | Register on day one, use the 30-day WebStorm trial meanwhile | 0 |
| Video or submission rushed | Medium | High | Start the docs early, draft by Dec 31, video Jan 7-11, submit Jan 12 | 7, 8 |
| A browser issue at the booth or for judges | Medium | Medium | Self-hosted assets, offline support, test in Chrome, Safari, and Firefox | 6 |

---

## 8. Timeline (flexible; slip rule in section 10)

| Dates | Phases | Output |
|---|---|---|
| Dec 4-6 | 0 | Registered, tools ready, repo and hosting claimed |
| Dec 6-11 | 1 | The rules engine, with tests |
| Dec 10-14 | 2 | AI policies and the balance simulation |
| Dec 12-18 | 3 | **Playable v0 online by Dec 18** |
| Dec 18-24 | 4 | Attract screen, results, leaderboard, kiosk behavior |
| Dec 24-31 | 5 | Polish, sound, accessibility. **All required documents in draft by Dec 31** |
| Jan 1-5 | 6 | Playtests, hardening, QA |
| **Jan 6** | | **Feature freeze** |
| Jan 7-11 | 7, 8 | Final write-ups, video, bonus case study, the submission form |
| **Jan 12** | 9 | **Submit** (evening). Jan 13, 2:00am GMT+7 is the hard limit |

---

## 9. Phases and quality gates

Each phase lists: **Goal**, **Steps**, a **Kickoff prompt** for your agent, and a **Quality gate**. Every phase also ends with an entry in `ai-workflow-log.md` and a commit.

### Phase 0: Registration and setup (Dec 4-6)
**Goal:** Everything registered, installed, and claimed.
**Steps**
1. **Register on Devpost** ("Join hackathon"). Trial codes can take up to 5 business days. Join the Cloud9 Discord (office hours) if useful.
2. Read the **Official Rules** (eligibility for your country, prize terms, Riot developer policy for games inspired by Riot titles).
3. Create or sign in to a **JetBrains account**. Install **WebStorm**. The 30-day trial starts on first launch; use the hackathon codes when they arrive. If you consider a free non-commercial license instead, read its terms first, since this entry competes for prizes.
4. Install the **Air plugin** from the Marketplace for your WebStorm version (check compatibility). Sign in so **Junie** works. Record versions in `NOTES.md`.
5. Create the public GitHub repo `draft-rush` with an **MIT `LICENSE`** at the root. Clone it into WebStorm. Create a Vercel project for it and record the address.
6. Add `.gitignore` entries for `node_modules`, `dist`, `.env*`, `.idea/workspace.xml`, `.idea/shelf/`, and local junk.
7. Create `NOTES.md` and start `ai-workflow-log.md` (copy the template).
8. Put the four guide files in the repo root.
**Kickoff prompt:** *"Read agent.md and blueprint.md. We are on Phase 0. Walk me through the setup steps one at a time and create NOTES.md."*
**Quality gate 0**
- [x] Registered on Devpost; the rules read; eligibility confirmed
- [x] WebStorm, Air, and Junie working (a test task completed and logged)
- [x] Public repo with MIT license at the root; Vercel project exists
- [x] `NOTES.md` has tool versions, dates, and the Vercel address
- [x] `ai-workflow-log.md` has its first entry (setup), including the exact Junie output, honest time estimate, and reviewed screenshot evidence

### Phase 1: Scaffold and rules engine (Dec 6-11)
**Goal:** A correct, tested engine and no UI beyond a placeholder.
**Steps**
1. Scaffold Vite, React, and TypeScript (strict). Add ESLint and Vitest. Add a GitHub Actions workflow (lint, typecheck, test, build).
2. Create WebStorm **run configurations** for dev, test, and build; commit them.
3. Build the engine: heroes data (12), roles and the cycle, duel resolution, round and series flow, draft order and initiative, lockout, scoring, and a seeded RNG.
4. Write tests for every rule: the cycle, neutral pairings, tie-breaks, the lockout (including a property test that at least three heroes remain available for any legal history), timeouts and auto-pick, and scoring.
5. Record in `NOTES.md` any rule you changed from section 5 and why.
**Kickoff prompt:** *"Phase 1. Build the engine in src/engine exactly as section 5 of blueprint.md, with seeded randomness and Vitest tests for every rule. No UI. Explain each piece in plain English."*
**Quality gate 1**
- [x] Lint, typecheck, tests, and build pass locally and in CI
- [x] Engine coverage is at least 90%
- [x] The lockout property test passes
- [x] The engine imports nothing from React or the browser
- [x] The run configurations work from the WebStorm toolbar (user confirmed Dev, Test, and Build all succeeded on 2026-12-06)

### Phase 2: AI coach and balance simulation (Dec 10-14)
**Goal:** An opponent worth playing, and numbers that prove the game is fair.
**Steps**
1. Implement the Easy, Normal, and Hard policies behind one interface.
2. Build `sim/run.ts`: seeded batches (for example 10,000 series) across policy pairings, reporting each hero's pick rate and win rate, the win rate by starter, and the average series length.
3. Tune hero powers, role bonus, and approved AI draft valuation until the targets in section 1 are met. Keep a log of each change and its effect.
4. Write the results to `docs/balance-report.md` (tables and the final settings).
**Kickoff prompt:** *"Phase 2. Build the AI policies and the seeded simulation harness. Report hero win rates, tune the powers to the targets in blueprint.md, and write docs/balance-report.md."*
**Quality gate 2**
- [x] Every hero's win rate is within 45-55% (45.93–53.98% in the final 90,000-series report, 2026-12-06)
- [x] The starter's advantage is below 5 points under the adopted `rotating-counter` order (4.05 points in the final 90,000-series report, 2026-12-06)
- [x] The Normal policy beats Easy clearly and loses sometimes to a strong human strategy (user-reported role-aware 10-series result: 5 human wins, 5 Normal wins; see `docs/balance-report.md`)
- [x] The simulation is reproducible from a seed, and the report is committed (reproduced on 2026-12-06; implementation/report commit `5295726`)
- [x] AI policy tests, lint, typecheck, and build pass (`npm test`: 44 tests, 2026-12-06)

Phase 2 passed on 2026-12-06: balance, human-play, reproducibility, and code-verification targets are met, and the report and implementation are committed.

### Phase 3: Playable v0 (Dec 12-18)
**Goal:** The whole loop is playable online.
**Steps**
1. Add the design tokens, the stage background, the hero icons (SVG in code, including the four new heroes), the hero card states, the slots, the timer ring, and the round pips, per `visual-guidelines.md`.
2. Build the Draft screen, the round result with the coach's note, and the series result (no leaderboard yet).
3. Support touch, mouse, and keyboard (arrow keys and Enter). Enforce the locked and taken states.
4. Deploy to Vercel and test on your phone and a laptop.
**Kickoff prompt:** *"Phase 3. Build the Draft, Round result, and Series result screens exactly per visual-guidelines.md, wired to the engine. Support touch, mouse, and keyboard. No new rules."*
**Quality gate 3**
- [x] A full best-of-three is playable on the live URL (branch preview: <https://draft-rush-git-phase-3-playable-v0-random-team-name1.vercel.app/>; checked 2026-12-06)
- [x] Locked and taken heroes cannot be picked; timeouts auto-pick and announce the choice (engine/UI checks)
- [x] Every card shows its counter; all 12 heroes have distinct shape, color, and role labels
- [x] Works at 1280x720, a 768 px tablet, and a phone; the user reports the iPhone XS game remains playable without important clipping
- [x] Lint, typecheck, tests, and build pass (`npm test`: 50 tests, 2026-12-06)

Phase 3 passed on 2026-12-06. The user reports Safari works without issues and Chrome on iPhone XS remains playable; a white gap is still visible along the left side in landscape. It is recorded as a known visual limitation, not a gameplay blocker. See `DOCUMENTATION-Phase 3-.md`.

### Phase 4: Attract, results, leaderboard, booth behavior (Dec 18-24)
**Steps:** the attract screen with the idle timer, the 3-letter initials entry (with a blocklist), the local top 5, the inactivity reset, the mute and fullscreen buttons, and the operator reset (long press). All data in `localStorage`, wrapped in try and catch.
**Quality gate 4**
- [x] Idle 30 seconds returns to attract; 45 seconds of inactivity mid-game resets cleanly (local browser checks; user accepted evidence on 2026-12-06)
- [x] The leaderboard persists, survives corrupted storage, and the operator reset works (unit/storage and local browser checks; user accepted evidence on 2026-12-06)
- [x] Works with storage blocked (the leaderboard just does not save) (injected tests and local browser warning; accepted by the agent under the user's delegation on 2026-12-06)

Phase 4 passed on 2026-12-06; the user accepted the first two gate items and delegated the third to the agent, which accepted the storage evidence. See `DOCUMENTATION-Phase 4-.md`. Implementation commit `a6fa97b` is published as an ancestor of the Phase 5 branch preview; Phase 4 was not deployed separately.

### Phase 5: Polish (Dec 24-31)
**Steps:** animation (calm, per `visual-guidelines.md`), synthesized sound with a mute, the coach's note copy, reduced-motion support, accessibility pass, and a how-to overlay (one screen, skippable). **Draft all required documents by Dec 31:** README, `docs/devpost-description.md`, `docs/methodology.md`, `docs/jetbrains-usage.md`.
**Quality gate 5**
- [x] Lighthouse accessibility `100` on the active mobile draft snapshot; a complete best-of-three is playable by keyboard alone (verified 2026-12-06)
- [x] Color is not the only signal; sampled guideline contrast pairs range from `5.26:1` to `17.42:1` (2026-12-06)
- [x] Reduced motion is respected; the sound preference is muted by default and can be toggled (2026-12-06)
- [x] The README, Devpost description, methodology, and JetBrains usage drafts exist

Phase 5 passed on 2026-12-06. Commit `9a3f2a4` is published on `phase-5-polish`; the branch preview <https://draft-rush-git-phase-5-polish-random-team-name1.vercel.app/> is verified live, and GitHub reports the Vercel deployment succeeded. The production domain was not promoted. See `DOCUMENTATION-Phase 5-.md`.

### Phase 6: Playtests, hardening, QA (Jan 1-5)
**Steps**
1. **Five playtests** with people who have not seen the game: give them nothing but the screen. Record where they hesitate in `docs/playtests.md`, and fix the top three issues.
2. Play 50 full series in a row, including idle and timeout cases.
3. Test in Chrome, Safari, and Firefox, on a laptop and a phone, and offline after the first load.
4. Security and privacy review (`agent.md` section 7): no secrets, no network calls at runtime.
**Quality gate 6**
- [ ] 4 of 5 testers finish a round unaided; fixes logged (five respondents A–E supplied feedback; per-tester unaided completion evidence remains unrecorded)
- [x] 50 consecutive playthroughs complete without crashes or stuck states (automated sessions, seeds `20261207`–`20261256`; `DOCUMENTATION-Phase 6-.md`)
- [x] Offline works after the first load with no post-load runtime requests (Chrome production-preview check; `DOCUMENTATION-Phase 6-.md`)
- [x] The secrets and privacy review is recorded in `NOTES.md` (2026-12-07)

Phase 6 is still open pending per-tester evidence that at least four of the five respondents completed a round unaided. The broader Chrome/Safari/Firefox laptop-and-phone matrix is also incomplete. See `DOCUMENTATION-Phase 6-.md` and `docs/playtests.md` for verified results and limitations.

### Feature freeze: Jan 6
Only bug fixes after this date.

### Phase 7: Final documents (Jan 1-8, overlapping)
**Steps:** finalize README (what it is, how to run, how to test, how to simulate, license), the description (features, which JetBrains tool did what), the methodology write-up (the balance simulation and the rules), `docs/jetbrains-usage.md` (with screenshots), and the bonus `docs/ai-case-study.md` from `ai-workflow-log.md`.
**Quality gate 7**
- [ ] Every claim is true and every number matches the reports
- [ ] A stranger can clone the repo and run it from the README alone
- [ ] `.idea`, `.junie`, and `.air` are committed after review

### Phase 8: Video and submission package (Jan 7-11)
**Steps**
1. Script the video (about 2:30, never above 3:00): the problem and the booth idea, a live round, the coach's note, the balance proof, the JetBrains tools in action, and a close.
2. Record, edit, and upload to YouTube as **public**. (A video brief for your coding agent can be adapted from the Cyclefied one.)
3. Publish the bonus case study at a public URL (a section in the repo or a public document).
4. Fill in the Devpost form as a draft: category, links, description, write-up, video, bonus URL.
**Quality gate 8**
- [ ] The video is under 3:00 and plays when logged out
- [ ] Every link opens in a private window: repo, live demo, video, bonus
- [ ] The form is complete as a draft

### Phase 9: Submit (Jan 12)
Re-check the live game, the license file, and every link. Submit in the evening, then confirm the submission shows as complete. Do not touch the repo's default branch afterward except for a true emergency.

---

## 10. Scope tiers and cut order

- **Must:** the engine with tests, the AI (Normal), a playable best-of-three with 12 heroes, results, a local leaderboard, a deployed link, the license, the README, the required write-ups, the video, and the evidence folders.
- **Should:** the balance simulation report (aim to do it; it supports the methodology), sound, Easy and Hard policies, the how-to overlay, offline support, and accessibility polish.
- **Could:** extra heroes or modes, a two-player mode, a replay of the round, and extra cosmetics.
- **Cut order if behind:** Could, then extra policies, then sound, then animation polish. **Never cut:** the engine tests, the deployed link, the license, the README, the write-ups, the video, or the evidence folders.
- **Slip rule:** if a phase slips more than three days, drop from the cut order until the freeze date is safe.

---

## 11. Progress tracker

| Phase | Gate passed | Date | Commit or tag |
|---|---|---|---|
| 0 Setup | [x] | 2026-12-06 | `54049de` |
| 1 Engine | [x] | 2026-12-06 | `4b612c3` |
| 2 AI and simulation | [x] | 2026-12-06 | `5295726` |
| 3 Playable v0 | [x] | 2026-12-06 | `44b3e26` |
| 4 Attract and leaderboard | [x] | 2026-12-06 | `a6fa97b` (published as Phase 5 ancestor) |
| 5 Polish and drafts | [x] | 2026-12-06 | `9a3f2a4` (`phase-5-polish` preview) |
| 6 Playtests and QA | [ ] | | |
| 7 Final documents | [ ] | | |
| 8 Video and package | [ ] | | |
| 9 Submit | [ ] | | |
