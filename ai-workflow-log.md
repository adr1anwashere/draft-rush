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
| WebStorm version | Not recorded; the user confirmed WebStorm is installed |
| Air plugin version | Not recorded; the user confirmed Air is enabled |
| Junie sign-in and plan (for example free Lite or the hackathon trial) | `Junie by JetBrains` appeared as available and displayed “free”; the user reports the WebStorm test task completed without a trial/payment prompt |
| Other agents connected through Air (if any) | Not confirmed |
| Date the JetBrains trial codes arrived | Unknown |
| Repo | Public repository exists at <https://github.com/adr1anwashere/draft-rush> but is empty; this workspace is not a Git repository and has no configured remote |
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

### Phase 0: Registration and setup (in progress; 2026-12-06)
- **Goal:** Record verified setup evidence and identify what remains before Quality gate 0 can pass.
- **JetBrains tool(s) used:** WebStorm AI Chat with `Junie by JetBrains` selected (test completion confirmed by the user); Air is enabled, but its specific role in the test was not independently confirmed.
- **Task given to the agent:** Review the Phase 0 status and official eligibility/prize terms, then record confirmed facts without marking the gate complete.
- **What worked:** The user confirmed Devpost registration, age-of-majority eligibility, JetBrains account access, WebStorm installation, Air enabled, and that the read-only Junie test completed without a trial/payment prompt. The current official rules were checked.
- **What the AI got wrong:** Not assessed; Phase 0 is still in progress.
- **How I caught it:** The user reported the test outcome; the setup table had been blank and the workspace check found no Git repository or remote.
- **How it was fixed:** Added a partial setup record and created `NOTES.md`; the repository URL is now verified, but the GitHub repo is empty. The exact Junie response and screenshot, publishing the local files, and hosting setup are still pending.
- **Approximate time:** Not tracked; no retrospective estimate recorded.
- **Evidence:** User confirmations in the conversation; [Official Rules](https://cloud9.devpost.com/rules), reviewed 2026-12-06; public repository page at <https://github.com/adr1anwashere/draft-rush> checked 2026-12-06 and found empty. The user reports the Junie task completed without a payment prompt; its output and screenshot are not yet recorded. No commit evidence yet.
- **Lesson:** A user-confirmed status is useful evidence, but it does not replace an in-IDE Junie test, repository/hosting verification, or recorded tool versions.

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
