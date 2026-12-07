# ai-workflow-log.md: Draft Rush

> The raw material for the **AI-Powered Workflow Story** bonus. The bonus asks how AI or JetBrains tools (a JetBrains IDE, Junie, or Air) helped build the project and solve key challenges. It only counts when the work really happened in those tools.
> Fill an entry **after every phase** (the agent does this; I review). Be honest. Mistakes and fixes make the story credible.
> Screenshots go in `docs/screens/`, named `phase-N-short-name.png`. **Check every screenshot for personal information before committing.**

---

## How to use this file

1. After each phase, copy the **entry template** (section 3) and fill it in.
2. Keep entries short and concrete. Numbers beat adjectives.
3. In Phase 7, turn the best entries into `docs/ai-case-study.md` (section 4) and publish it at a public URL.
4. The bonus asks for a direct URL to the case study or a short video. A section in the repo or a public document works.

---

## 1. Setup record

| Item | Value |
|---|---|
| WebStorm version | Build `WS-263.7307.348` (built 2026-11-23); user checked About on 2026-12-06 |
| Air plugin version | `263.7307.366-mac-arm64`; user confirmed Air is enabled and checked the version on 2026-12-06 |
| Junie sign-in and plan (for example free Lite or the hackathon trial) | `Junie by JetBrains` appeared as available and displayed “free”; the user reports the WebStorm test task completed without a trial/payment prompt |
| Other agents connected through Air (if any) | Not confirmed |
| Date the JetBrains trial codes arrived | Unknown |
| Node.js / npm | Node.js `v26.12.1`; npm `12.2.2`; verified locally 2026-12-06 |
| Git | `2.50.1 (Apple Git-155)`; verified locally 2026-12-06 |
| Repo | Public repository at <https://github.com/adr1anwashere/draft-rush>; default branch `phase-0-setup` contains the seven approved setup files, including the root MIT `LICENSE`; verified 2026-12-06 at commit `54049de` |
| Vercel | User reports the project was created with domain <https://draft-rush-iota.vercel.app/>; root reportedly returns `404 NOT_FOUND`, so it is not a playable deployment |
| Process files used | `agent (1).md`, `blueprint (1).md`, `visual-guidelines.md`, and this log (phased, with quality gates) |

---

## 2. Workflow summary (fill in at the end, drafted early)

- **The process:** a written blueprint split into phases, each ending in a quality gate that I verify before the next phase begins. A rulebook (`agent.md`) tells the agent how to behave: plain-English explanations, small changes, tests first for rules, no network or secrets.
- **Division of work:** what I decided (product, rules, look, scope cuts) and what the agents did (code, tests, simulation, refactors).
- **How the IDE was used:** run configurations, the test runner, the debugger, inspections and quick-fixes, refactors, and diff review.

---

## 3. Entry template (copy for each phase)

### Phase N: <name> (date)
- **Goal:**
- **JetBrains tool(s) used:** WebStorm / Air / Junie / other (and the feature: run config, test runner, debugger, inspection, refactor, Git window, diff review)
- **Task given to the agent (1-2 lines):**
- **What worked:**
- **What the AI got wrong (be specific):**
- **How I caught it** (a test, a gate item, the debugger, my own review):
- **How it was fixed:**
- **Approximate time:** with AI ____ hours; my estimate without ____ hours
- **Evidence:** screenshot path(s), commit hash(es), test or simulation numbers
- **Lesson:**

---

## 4. Case study outline (`docs/ai-case-study.md`, about 1 to 1.5 pages)

1. **The challenge:** one person, no coding background, about five weeks, a game with real rules that must be fair.
2. **The setup:** WebStorm, Air, and Junie (and anything connected through Air). Why this combination.
3. **The method:** the blueprint and quality gates, the agent rulebook, and why tests and a simulation came before the interface.
4. **Three or four concrete moments** (each: the problem, what the AI did, what it got wrong, how it was caught and fixed). Candidates:
   - Finding that eight heroes could not support three picks per round with lockouts, and fixing it with twelve and a property test.
   - The simulation exposing an overpowered hero, and the tuning loop that fixed it.
   - A bug found with the IDE debugger or a failing test, not by eye.
   - A refactor done through the IDE, and what it saved.
5. **The numbers:** tests written, engine coverage, simulations run, hero win-rate range, number of agent tasks, and time saved (an honest estimate).
6. **Where AI fell short, and the guardrails that mattered:** for example, rules without tests, drift from the plan, unrequested features.
7. **Takeaways:** what I would do again, and what I would change.

---

## 5. Entries

*(Add Phase 0 to Phase 9 here as they are completed.)*

### Phase 0: Registration and setup (complete; 2026-12-06)
- **Goal:** Record verified setup evidence and pass Quality gate 0.
- **JetBrains tool(s) used:** WebStorm AI Chat with `Junie by JetBrains` selected (test completion confirmed by the user); Air is enabled, but its specific role in the test was not independently confirmed.
- **Task given to the agent:** “Read `agent (1).md` and `blueprint (1).md`. Summarize the current Phase 0 status and the next incomplete checklist item. Do not edit any files.”
- **What worked:** Junie summarized the four checked gate items and identified the first setup entry in `ai-workflow-log.md` as the remaining item. It stated that it did not edit files and did not independently verify the setup.
- **What the AI got wrong:** My setup notes still described the repository as empty after its initial files had been pushed; I corrected that status after verifying the remote.
- **How I caught it:** The user shared Junie's actual response, including its verification caveat. I separately verified the pushed remote branch and commit, GitHub's public repository metadata, and the root `LICENSE`.
- **How it was fixed:** Published the seven approved setup files in commit `54049deb910492d9c894aeb072b6ccdf86285216` on `phase-0-setup` and updated the setup records. The user reports creating a Vercel project at <https://draft-rush-iota.vercel.app/>, whose root currently returns `404 NOT_FOUND`; it is a hosting placeholder, not a playable deployment. The final Junie screenshot was reviewed and is suitable at `docs/screens/phase-0-setup.png`.
- **Approximate time:** With AI: not tracked. Without AI: the user cannot estimate; time saved is unknown.
- **Evidence:** User confirmations in the conversation; [Official Rules](https://cloud9.devpost.com/rules), reviewed 2026-12-06; GitHub API confirms the repository is public and `phase-0-setup` is the default branch; remote ref points to commit `54049de`; the root `LICENSE` was fetched from that branch and is MIT. The user-provided Junie summary was recorded verbatim below, and `docs/screens/phase-0-setup.png` was reviewed as suitable. The user reports the Vercel root displays `404 NOT_FOUND`.
- **Junie output:**
  > Phase 0 is not yet marked complete: the progress tracker’s Phase 0 gate remains unchecked. In Quality Gate 0, the first four items are checked—Devpost/rules/eligibility, WebStorm/Air/Junie, the public repo with MIT license and Vercel project, and the required NOTES.md details.
  >
  > Next incomplete checklist item
  >
  > Add the first setup entry to ai-workflow-log.md. It is the only unchecked item in Quality Gate 0. This reflects the checklist’s recorded status; I did not independently verify the completed setup steps. No files were edited.
- **Lesson:** A checklist summary is not independent proof; record the actual output and keep separate evidence for the setup steps it describes.

---

### Phase 1: Scaffold and rules engine (complete; 2026-12-06)
- **Goal:** Scaffold the Vite/React/strict-TypeScript application and implement the tested, UI-independent rules engine.
- **JetBrains tool(s) used:** Junie-assisted project work and terminal validation. The user confirmed running the shared Dev, Test, and Build configurations successfully from WebStorm's toolbar after stopping the stale Vite process and reloading the project.
- **Task given to the agent:** Implement Phase 1 from `blueprint (1).md`: the 12-hero roster, counter cycle, duels, rounds, draft order, lockout, series flow, scoring, timeout auto-picks, seeded randomness, tests, and CI scaffold; keep the UI as a placeholder.
- **What worked:** All 28 tests pass. The lockout checks cover all 924 shared six-hero sets and 250 generated asymmetric two-round histories. Engine line coverage is 96.94%; lint, strict typecheck, build, and `npm audit` pass locally.
- **What the AI got wrong:** The first coverage run was 88.46%, below the 90% gate; the initial typecheck also found a missing CSS declaration and an over-constrained scoring input.
- **How I caught it:** Vitest coverage and the strict TypeScript check reported the gaps before the quality gate was considered complete.
- **How it was fixed:** Added negative-input and state-transition tests, raising coverage to 96.94%; added Vite client types and narrowed scoring's input contract. No engine code imports React or browser APIs.
- **Approximate time:** With AI: not tracked. Without AI: not estimated; no time-saved figure is claimed.
- **Evidence:** `npm ci`; `npm test` (28 Phase 1 tests passing); `npm run test:coverage` (96.94% engine lines); `npm run lint`; `npm run typecheck`; `npm run build`; `npm audit` (zero vulnerabilities); local Vite request returned HTTP 200; GitHub Actions passed for commit `4b612c3` ([run 47600132726](https://github.com/adr1anwashere/draft-rush/actions/runs/47600132726)). The user confirmed all three shared run configurations succeeded from the WebStorm toolbar on 2026-12-06.
- **Lesson:** Coverage thresholds surface missing edge paths; a passing happy-path suite alone did not meet the gate. The stale Vite server also had to be stopped before the Dev configuration could start cleanly.

---

### Phase 2: AI coach and balance simulation (complete; 2026-12-06)
- **Goal:** Implement three seeded coach policies, measure hero balance reproducibly, and provide the required Phase 2 human playtest.
- **JetBrains tool(s) used:** Junie-assisted implementation and documentation; npm tests and simulation; Chrome DevTools CLI browser smoke test. WebStorm use of the shared simulation configuration has not been confirmed.
- **Task given to the agent:** Implement Easy, Normal, and Hard policies, build a seeded policy-pairing simulator, tune the candidate, and add a local-only harness for the required human check.
- **What worked:** The final `rotating-counter` run used seed `20261206`, 10,000 series for each of nine ordered pairings (90,000 total), and measured a 4.05-point starter advantage with all hero rates in 45.93–53.98%. A complete browser smoke test verified coach turns, legal picks, lockouts, round/series results, and a fresh seeded series. The user-reported role-aware 10-series playtest was 5–5; Normal lost five series.
- **What the AI got wrong:** Power-only and global role-value trials could not meet both balance targets together; several alternatives overcorrected role matchups. The first browser walkthrough also revealed an off-by-one round label.
- **How I caught it:** Per-hero seeded simulation metrics, deterministic policy tests, strict TypeScript validation, and browser inspection of the full best-of-three flow.
- **How it was fixed:** Measured role/counter-pick-specific AI valuation was added while keeping all hero powers at `3`, the `+0.5/-0.5` combat rule, and the role cycle unchanged. Each side advances its own deterministic seed stream; the result-screen label was corrected. The user approved the linear per-round time-bonus formula and selected `rotating-counter` as default on 2026-12-06.
- **Approximate time:** Not recorded.
- **Evidence:** `npm test` (44 passing); `npm run test:coverage` (96.79% engine lines); `npm run lint`; `npm run typecheck`; `npm run build`; and `npm run simulate -- --seed=20261206 --series-per-pairing=10000` (90,000 total, 4.05-point starter advantage, hero rates `45.93–53.98%`). The user reported 10 role-aware series (5 player wins, 5 Normal wins); the earlier random 2–8 result is exploratory only. Implementation and report are in commit `5295726`; see `docs/balance-report.md`.
- **Lesson:** Reproducibility alone is not enough: balance needed to be measured across each hero and the starter position. Counter-pick-specific valuation brought both simulation targets into range without changing the combat cycle, and hand-play evidence must record the actual strategy as well as the tally.

---

### Phase 3: Playable v0 (complete; 2026-12-06)
- **Goal:** Deploy and verify a responsive, playable best-of-three using the existing engine and Normal coach.
- **JetBrains tool(s) used:** Junie-assisted implementation and documentation; project scripts and browser checks were used for validation. Use of WebStorm-specific debugger, inspections, or refactor tools during Phase 3 was not confirmed.
- **Task given to the agent:** Implement the Draft, round-result, and series-result screens; add the preparation screen and sticky phone controls; deploy only after approval and verify the live game.
- **What worked:** The live branch preview plays the complete loop, including preparation, legal picks, coach turns, results, and restart. The 50-test suite, lint, typecheck, and production build pass.
- **What the AI got wrong:** Browser emulation did not initially expose the remaining iPhone Chrome landscape white gap.
- **How I caught it:** The user tested the deployed game on an iPhone XS in Chrome and Safari and reported that the game remains playable without important clipping, but Chrome landscape still has a white gap on the left.
- **How it was fixed:** Short-screen scrolling, safe-area layout, a sticky role/counter cycle, and a sticky Lock In action were added and deployed. The Chrome landscape gap remains documented as a visual limitation; Safari was reported to work without issues.
- **Approximate time:** Not recorded.
- **Evidence:** Live branch preview <https://draft-rush-git-phase-3-playable-v0-random-team-name1.vercel.app/>; implementation commit `44b3e26`; `npm test` (50 tests), `npm run lint`, `npm run typecheck`, and `npm run build`; user-reported iPhone XS checks. See `DOCUMENTATION-Phase 3-.md`.
- **Lesson:** A responsive emulator pass does not replace physical-device checks; record browser-specific visual differences separately from gameplay failures.

---

### Phase 4: Attract, leaderboard, and booth behavior (gate passed; locally committed; 2026-12-06)
- **Goal:** Add idle resets, a private local top-five leaderboard, initials validation, booth controls, and robust storage behavior.
- **JetBrains tool(s) used:** Junie-assisted implementation; project test/lint/build scripts; Chrome DevTools CLI for local browser checks. WebStorm-specific debugger, inspections, refactors, or Git-window use during this phase was not confirmed.
- **Task given to the agent:** Implement the Phase 4 booth features from `blueprint (1).md`, preserve existing game rules, keep storage local, and verify corrupt/blocked storage behavior.
- **What worked:** The 61-test suite, lint, typecheck, and production build pass. A browser-automated full series saved `RSH` (277 points), retained it after reload, and cleared it through the confirmed operator reset; browser checks also verified both idle thresholds, mute preference persistence, fullscreen, and a visible warning when local storage access throws.
- **What the AI got wrong:** An early activity handler treated passive pointer movement as a start action on the attract screen.
- **How I caught it:** Reviewing the distinction between inactivity activity and intentional attract-screen input showed that mouse movement should refresh the idle timer but not start preparation.
- **How it was fixed:** Passive pointer movement now only refreshes inactivity; a pointer press or keypress starts preparation. Storage reset also attempts to clear each app-owned key independently.
- **Approximate time:** Not recorded; no time-saved figure is claimed.
- **Evidence:** `docs/screens/phase-4-attract.png`; `npm test` (61 passing), `npm run lint`, `npm run typecheck`, `npm run build`, and local production-preview checks. Corrupt/blocked storage unit tests and the browser-level blocked-access simulation are documented in `DOCUMENTATION-Phase 4-.md`.
- **Gate decision:** The user accepted the first two criteria and delegated blocked-storage acceptance to the agent; it was accepted based on the injected failures and visible browser warning. The blueprint tracker is marked passed. Commit `a6fa97b` is published as an ancestor of the Phase 5 branch commit `9a3f2a4`; the Phase 5 preview includes this implementation, with no separate Phase 4 deployment.
- **Lesson:** Treat passive activity and intentional input as distinct events, and test browser storage failures as part of the booth flow.

---

### Phase 5: Polish and submission drafts (gate passed; branch preview published; 2026-12-06)
- **Goal:** Add calm motion, accessible keyboard interactions, optional sound, reduced-motion support, a skippable guide, and draft project documents.
- **JetBrains tool(s) used:** Junie-assisted implementation and documentation; project test/lint/typecheck/build scripts; Chrome DevTools CLI for local browser and Lighthouse checks. WebStorm-specific debugger, inspections, refactors, or Git-window use during this phase was not confirmed.
- **Task given to the agent:** Complete the Phase 5 polish in `blueprint (1).md`, preserve game rules, respect the visual/accessibility guidelines, and create accurate README, Devpost, methodology, and JetBrains-usage drafts.
- **What worked:** `npm test` (66 tests), lint, strict typecheck, production build, and `git diff --check` passed. Lighthouse active-draft mobile snapshot scored 100 for Accessibility and Best Practices. The keyboard-only browser check finished a best-of-three and returned to preparation; the 12-second countdown was paused only in the temporary browser tab to avoid command latency.
- **What the AI got wrong:** The first accessibility pass gave hero cards an `aria-label` that replaced their visible text in the accessible name; a first keyboard test assertion also counted the programmatically focusable screen container as a hero button.
- **How I caught it:** Lighthouse reported label/content mismatch; the test output and keyboard-only browser inspection distinguished the screen container from hero controls. A strict typecheck also caught a removed keyboard-event type import used elsewhere in the component.
- **How it was fixed:** Removed the redundant hero `aria-label` so visible name/role/counter/state text is announced, narrowed the roster tab-stop test to buttons, restored the type import, and adopted a roving Tab/arrow-key focus pattern. Native dialog behavior keeps keyboard focus contained and restores it after dismissal.
- **Approximate time:** Not recorded; no time-saved figure is claimed.
- **Evidence:** `docs/screens/phase-5-how-to.png`; 66 passing tests; Lighthouse Accessibility 100; reduced-motion emulation (screen/duel/timer animations `none`); sampled contrast ratios 5.26:1–17.42:1 and primary button text 12.28:1. Full details are in `DOCUMENTATION-Phase 5-.md`.
- **Gate decision:** Phase 5 passed on 2026-12-06. Implementation and records are committed as `9a3f2a4` and pushed on `phase-5-polish`; the live branch preview is <https://draft-rush-git-phase-5-polish-random-team-name1.vercel.app/>. Browser inspection confirmed the ready/how-to/draft flow and no console errors, and GitHub reports the Vercel deployment succeeded. The production domain was not promoted.
- **Lesson:** Accessible names should reflect visible labels; keyboard navigation must respect the pick timer, so a large button grid benefits from a roving focus model.

---

### Phase 6: Playtests, hardening, QA (partial verification; 2026-12-07)
- **Goal:** Complete the reliability, offline, and privacy evidence while keeping the quality gate open until the first-time-user study is recorded.
- **JetBrains tool(s) used:** Junie-assisted implementation/documentation; project scripts; the WebStorm-bundled Chrome DevTools CLI for viewport, network, and offline checks. The WebStorm debugger/inspection/refactor workflow was not used for this task.
- **Task given to the agent:** Run 50 consecutive series with idle/timeout cases, verify offline operation, record the security/privacy review, implement A–E feedback, restore the requested pentagon and simple hero emblems, and update the draft timer to 15/15/12 seconds while removing duplicate linear role-counter text.
- **What worked:** The deterministic stress test completed 50 full best-of-three sessions with seeds `20261207`–`20261256`, including 10 seeded player timeouts. The production build completed a timeout, coach response, and round result offline with no requests beyond its seven initial same-origin assets. `npm audit` reported zero vulnerabilities.
- **What the AI got wrong:** The first development-server offline result was too weak to prove zero runtime requests because two local font variants attempted after offline mode was enabled and failed. A first mobile width check also relied on the document width and missed an over-wide roster hidden inside the app shell. During this follow-up, one progress note said the requested checks were green before they had run; I corrected that and recorded results only after executing the commands.
- **How I caught it:** Inspected the complete network request list and measured the rendered roster/role-cycle widths at `375×812`; the hero grid had expanded to 412 px while its panel was only 359 px.
- **How it was fixed:** Repeated offline verification on the local production build after all assets loaded, then constrained intrinsic grid widths and kept the pentagon diagram within the roster. Rechecked the mobile draft; screenshot: `docs/screens/phase-6-draft-guidance.png`. Follow-up A–E changes are recorded in `docs/playtests.md`; the current UI uses the requested pentagon, simple hero emblems, and 15/15/12-second timers, with the duplicate linear counter text removed. The full-size diagram scrolls normally on short phones to avoid covering cards, while Lock In remains sticky.
- **Approximate time:** Not tracked; no without-AI estimate or time-saved figure is claimed.
- **Evidence:** Follow-up `npm test` (80 passing); `npm run lint`; `npm run build` (including typecheck); local production-preview check at `375×812` confirmed 15 seconds at the opening pick, no duplicate linear counter text, and no diagram/card overlap while scrolling. Offline continuation with eight same-origin requests before disconnect and zero additional requests after; prior 50-series seeds and `npm audit` result are recorded in `DOCUMENTATION-Phase 6-.md` and `docs/playtests.md`.
- **Gate decision:** The automated reliability, offline, and security-review items are recorded as passed. Phase 6 remains open because the required five-person first-time playtest and the full browser/device matrix are not evidenced.
- **Lesson:** A page-level width check can hide overflowing child components; inspect actual component bounds and distinguish offline production behavior from development-server asset loading.

---

## 6. Screenshot checklist (capture as you go)

- [ ] Air and Junie working inside WebStorm (a task and its diff review)
- [ ] The run configurations toolbar (dev, test, build, sim)
- [ ] The test runner with the engine tests passing
- [ ] The debugger paused inside the duel resolution
- [ ] An inspection or quick-fix applied
- [ ] A refactor (rename or extract) through the IDE
- [ ] The simulation report (before and after tuning)
- [ ] The live game, deployed
