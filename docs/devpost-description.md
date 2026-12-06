# Draft Devpost description — Draft Rush

> **Draft only.** This copy has not been submitted. Replace or verify the demo link and other submission details after a current public build is available.

## Tagline

Out-draft the coach. Win the counter game.

## Short description

Draft Rush is a fast, booth-friendly hero-drafting game about reading role counters and adapting to an AI coach. Pick three heroes, lock them in before time runs out, and win two rounds to take the series.

## Inspiration

Draft decisions can be strategic without requiring a long tutorial or fast reflexes. Draft Rush turns the role-counter idea into a short, watchable match that a first-time player can understand from the screen.

## What it does

Players choose from twelve original heroes across five roles. The visible counter cycle helps them respond to the Normal coach, while the No-Repeat rule makes each round's roster choices matter. A best-of-three series presents the draft, paired duels, round results, and a final result. The local booth flow adds preparation and how-to screens, a device-local top-five leaderboard, optional synthesized sound, and inactivity/operator resets.

The coach is a deterministic game policy, not a hosted language model. The game does not need an account or external AI service. Scores and the sound preference are kept in browser storage when available.

## How it was built

The project uses React, TypeScript, Vite, and a pure TypeScript rules engine. Seeded simulations compare the Easy, Normal, and Hard policies and measure each hero's pick win rate and the starter advantage. The final recorded run contains 90,000 series; the settings and individual results are available in `docs/balance-report.md`.

WebStorm is the project IDE. The user confirmed the shared Dev, Test, and Build run configurations worked from its toolbar. Junie assisted with implementation, tests, and project documentation. Air was enabled in WebStorm, but its specific contribution to this project has not been independently recorded; do not claim a particular Air workflow without demonstrating it.

## Built with

React, TypeScript, Vite, Vitest, original inline SVG hero art, Web Audio API, WebStorm, and Junie.

## Submission links — to verify before publishing

- Repository: <https://github.com/adr1anwashere/draft-rush>
- Demo: the currently linked Phase 3 preview is not the local Phase 4/5 build; replace this with a verified current deployment before submission.
- Video and bonus case study: not prepared yet.