# Draft Rush balance report

> Current default: `rotating-counter`, adopted on 2026-12-06. The original `alternating` order is retained below as a historical comparison.

## Method

- Root seed: `20261206`.
- 10,000 series per ordered player/coach policy pairing; 90,000 series total across Easy, Normal, and Hard.
- Each side advances its own deterministic random stream. The simulation includes no runtime network calls or `Math.random` use in the engine.
- Hero pick win rate counts an even duel as half a win; pick rate is the share of all hero appearances.
- Starter rate is measured per completed round, where the starter is the side that drafts first and receives initiative on tied rounds. Starter advantage is starter rate minus non-starter rate; the sign is retained to show which side has the edge.
- Average series length counts completed rounds.

## Current candidate settings

- All heroes have power `3`.
- Role cycle: Guard → Striker → Assassin → Control → Scout → Guard. Combat bonus: `+0.5` for a counter, `-0.5` when countered, `0` for neutral roles.
- AI draft valuation uses role-counter weight `1`, power weight `0`, and role biases: Guard `1.25`, Striker `-1.05`, Assassin `-0.55`, Control `1.35`, Scout `-0.1`.
- When responding to a visible opposing pick, additional counter-pick biases are Guard `-0.15`, Striker `0.3`, Assassin `0.2`, Control `0`, Scout `-0.25`. Opening picks do not use these additional biases.
- `rotating-counter` remains the adopted default; initiative and scoring remain unchanged from Phase 1.

## Historical alternating-order baseline

- Historical command at the time: `npm run simulate -- --seed=20261206 --series-per-pairing=10000 --draft-order=alternating`. These values predate the final AI valuation settings below and are not reproduced by the current source configuration.
- Total series: 90,000.
- Average series length: 2.338 rounds.
- Starter round win rate: 39.18%.
- Non-starter round win rate: 60.82%.
- Starter advantage: `-21.64` percentage points (a 21.64-point advantage for the non-starter/second picker).
- Hero pick win rates range from 43.56% to 55.97%; this fails the 45–55% target, though all heroes remain within the 40–60% safety range.
- Normal beats Easy clearly in these simulated pairings: Normal wins 94.75% when assigned player against Easy coach; when Normal is coach against Easy player, Normal wins 97.55%.

### Policy pairings (alternating)

| Player policy | Coach policy | Player series wins | Coach series wins | Player win rate |
|---|---|---:|---:|---:|
| Easy | Easy | 5,810 | 4,190 | 58.10% |
| Easy | Normal | 245 | 9,755 | 2.45% |
| Easy | Hard | 75 | 9,925 | 0.75% |
| Normal | Easy | 9,475 | 525 | 94.75% |
| Normal | Normal | 1,647 | 8,353 | 16.47% |
| Normal | Hard | 267 | 9,733 | 2.67% |
| Hard | Easy | 9,695 | 305 | 96.95% |
| Hard | Normal | 3,216 | 6,784 | 32.16% |
| Hard | Hard | 1,177 | 8,823 | 11.77% |

### Hero metrics (alternating)

| Hero | Picks | Pick rate | Pick win rate |
|---|---:|---:|---:|
| Prism | 111,685 | 8.85% | 53.15% |
| Nova | 111,732 | 8.85% | 53.59% |
| Comet | 111,376 | 8.82% | 53.41% |
| Bastion | 116,775 | 9.25% | 46.27% |
| Monolith | 116,861 | 9.26% | 46.47% |
| Shard | 106,031 | 8.40% | 55.97% |
| Fang | 106,120 | 8.41% | 55.80% |
| Orbit | 104,646 | 8.29% | 43.63% |
| Echo | 104,424 | 8.27% | 43.59% |
| Weave | 104,356 | 8.27% | 43.56% |
| Vector | 84,033 | 6.66% | 52.77% |
| Pulse | 84,337 | 6.68% | 52.88% |

## Earlier rotating-counter candidate (historical)

This order preserves initiative for the round starter but chooses one of slots 2 or 3 (deterministically from the series seed and round number) where the starter picks second. The other side picks second in the remaining two slots. The user selected it as the default after reviewing the simulation results.

- Historical run settings: seed `20261206`; 10,000 series per ordered policy pairing; 90,000 total. This candidate predates the final AI valuation settings below and is not reproduced by the current source configuration.
- Average series length: 2.324 rounds.
- Starter round win rate: 49.73%; non-starter round win rate: 50.27%.
- Starter advantage: `-0.54` percentage points, meeting the <5-point starter target in this run.
- Hero pick win rates range from 41.90% to 56.29%; the 45–55% target remains unmet, although no hero is outside the 40–60% safety range.

### Policy pairings

| Player policy | Coach policy | Player series wins | Coach series wins | Player win rate |
|---|---|---:|---:|---:|
| Easy | Easy | 5,800 | 4,200 | 58.00% |
| Easy | Normal | 335 | 9,665 | 3.35% |
| Easy | Hard | 66 | 9,934 | 0.66% |
| Normal | Easy | 9,667 | 333 | 96.67% |
| Normal | Normal | 4,273 | 5,727 | 42.73% |
| Normal | Hard | 2,599 | 7,401 | 25.99% |
| Hard | Easy | 9,918 | 82 | 99.18% |
| Hard | Normal | 5,498 | 4,502 | 54.98% |
| Hard | Hard | 3,309 | 6,691 | 33.09% |

### Hero pick win rates

| Hero | Pick win rate |
|---|---:|
| Prism | 52.78% |
| Nova | 52.91% |
| Comet | 52.79% |
| Bastion | 48.44% |
| Monolith | 48.62% |
| Shard | 53.55% |
| Fang | 53.41% |
| Orbit | 41.90% |
| Echo | 42.03% |
| Weave | 41.94% |
| Vector | 56.25% |
| Pulse | 56.29% |

## Final tuned candidate: rotating-counter

- Reproduce with `npm run simulate -- --seed=20261206 --series-per-pairing=10000`.
- Seed: `20261206`; 10,000 series per ordered policy pairing; 90,000 total.
- Average series length: 2.483 rounds.
- Starter round win rate: 52.03%; non-starter round win rate: 47.97%.
- Starter advantage: `4.05` percentage points, meeting the <5-point target.
- Hero pick win rates range from 45.93% to 53.98%; all 12 heroes meet the 45–55% target.
- Normal beats Easy in both policy positions: Normal wins 79.17% as player against Easy coach and 74.78% as coach against Easy player.

### Policy pairings

| Player policy | Coach policy | Player series wins | Coach series wins | Player win rate |
|---|---|---:|---:|---:|
| Easy | Easy | 5,998 | 4,002 | 59.98% |
| Easy | Normal | 2,522 | 7,478 | 25.22% |
| Easy | Hard | 1,648 | 8,352 | 16.48% |
| Normal | Easy | 7,917 | 2,083 | 79.17% |
| Normal | Normal | 5,598 | 4,402 | 55.98% |
| Normal | Hard | 6,024 | 3,976 | 60.24% |
| Hard | Easy | 9,119 | 881 | 91.19% |
| Hard | Normal | 6,380 | 3,620 | 63.80% |
| Hard | Hard | 8,083 | 1,917 | 80.83% |

### Hero metrics

| Hero | Picks | Pick rate | Pick win rate |
|---|---:|---:|---:|
| Prism | 65,437 | 4.88% | 47.66% |
| Nova | 65,180 | 4.86% | 48.09% |
| Comet | 65,284 | 4.87% | 47.95% |
| Bastion | 153,475 | 11.45% | 46.07% |
| Monolith | 153,479 | 11.45% | 45.93% |
| Shard | 80,643 | 6.02% | 53.98% |
| Fang | 80,711 | 6.02% | 53.73% |
| Orbit | 153,565 | 11.46% | 50.83% |
| Echo | 153,809 | 11.47% | 50.78% |
| Weave | 153,622 | 11.46% | 50.74% |
| Vector | 107,837 | 8.04% | 53.08% |
| Pulse | 107,520 | 8.02% | 53.03% |

## Tuning notes

All tuning trials below used seed `20261206` and 1,000 series per pairing unless marked as the final run.

| Trial | Hero power / AI valuation | Result | Decision |
|---|---|---|---|
| Baseline | All heroes 3 | Vector 60.68%, Pulse 60.31%; starter advantage −22.45 points | Rejected: Scouts exceeded the 40–60% safety range. |
| Candidate | Vector/Pulse 2; others 3 | Scout rates 53.43%/53.00%; Control heroes 43.23–43.44%, Assassin heroes 55.62–55.76%; starter advantage −21.38 points | Kept for the larger final run; still misses strict targets. |
| Control power 4 | Control heroes 4, Scouts 2, others 3 | Assassin heroes reached about 86%; starter advantage −50.36 points | Rejected as a severe overcorrection. |
| Fixed alternate orders | Vector/Pulse 2; others 3 | Starter gaps: `starter-counter` +36.69; `balanced-counter` −18.75; slot 1 +31.22; slot 2 +18.05; random slot openers +23.83 points | None met the <5-point target. |
| Rotating counter | Vector/Pulse 2; others 3 | −1.02 points at 1,000 per pairing; −0.54 at 10,000 per pairing | Adopted as the default; meets the starter target but misses hero targets. |
| Control 4 / Assassin 1 | Control heroes 4, Assassin heroes 1, Scouts 2 | Rotating-order sample: starter +19.23 points; Strikers about 35–36%, Controls about 60% | Rejected as another severe overcorrection. |
| Role and counter-pick AI valuation | All heroes 3; combat counter ±0.5; role and counter-pick biases as listed above | Final 90,000-series run: hero rates 45.93–53.98%; starter advantage +4.05 points | Accepted; both simulation balance targets pass. |

## Human playtest status

- The local harness completed a browser smoke test through a full best-of-three, including Normal picks, lockouts, round/series results, and starting a fresh seeded series. This is functional verification, not part of the user-play tally.
- Exploratory user-reported run on 2026-12-06: 10 complete series with random hero choices; player won 2 and Normal won 8. This does not count as the planned strong-strategy check.
- Qualifying user-reported retest on 2026-12-06: 10 complete best-of-three series; player won 5 and Normal won 5. The user described an adaptive role-aware method: choosing after Normal's hero was revealed, and, when a preferred role was unavailable, matching the opposing role or choosing two positions away. The tally and method are self-reported, not independently observed.
- Normal lost 5 of the 10 role-aware human series, satisfying the qualitative human-play check. The initial random 2–8 run remains exploratory and is not included in this result.

The final reproducible `rotating-counter` candidate meets the hero and starter targets and the role-aware human-play check. The original `alternating` order remains available as a historical comparison and does not meet the starter target. Full closeout verification and project-record updates remain pending; do not mark Phase 2 complete until those checks pass.