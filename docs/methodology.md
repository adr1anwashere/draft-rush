# Draft Rush rules and balance methodology

## Game model

Draft Rush is a deterministic best-of-three hero draft against a Normal coach. The roster has twelve heroes in five roles: Guard, Striker, Assassin, Control, and Scout. The cycle is Guard → Striker → Assassin → Control → Scout → Guard; a role counters the next role in that cycle.

Each round contains three paired duels. Heroes selected in an earlier round are locked for that side, and a hero picked in the current round is unavailable to the opponent. Each pick has a 15-second limit in Rounds 1 and 2 and a 12-second limit in Round 3; expiration uses the engine's seeded legal auto-pick. Round initiative resolves a tied duel count. The series ends when a side wins two rounds.

Hero powers are currently `3` for all heroes. A role counter adds `+0.5` to the countering hero and `-0.5` to the countered hero; neutral matchups add no role adjustment. The time bonus is applied once per round as `floor(50 × total player seconds remaining / round maximum)`, where the maximum is 45 seconds in Rounds 1–2 and 36 seconds in Round 3.

## Coach policies

- **Easy:** seeded random selection among legal available heroes.
- **Normal:** role-counter and role valuation with a seeded mistake chance.
- **Hard:** lightweight lookahead that considers the current pick, remaining picks, and future lockout value.

The policies consume deterministic random streams. Player and coach streams are independent so one side's random draw count does not shift the other's results.

## Simulation method

Reproduce the recorded final report with:

```sh
npm run simulate -- --seed=20261206 --series-per-pairing=10000
```

This evaluates nine ordered player/coach pairings (Easy, Normal, and Hard in each position), 10,000 series per pairing, for 90,000 series total. The selected draft order is `rotating-counter`; the original `alternating` order remains documented as historical comparison. The final run reports a `4.05` percentage-point starter advantage, average series length `2.483` rounds, and hero pick win rates from `45.93%` to `53.98%`.

Hero pick rate is the share of all hero appearances. Hero pick win rate gives an even duel half a win. Starter advantage is the starter's completed-round win rate minus the non-starter's rate; its sign is retained. The final AI valuation settings, pairings, and per-hero results are in `docs/balance-report.md`.

## Human check and limits

The Phase 2 playtest was user-reported: ten complete role-aware series, five player wins and five Normal wins. The player chose after seeing the coach's revealed hero and adapted when a preferred role was unavailable. The result and strategy are self-reported, not independently observed. An earlier random-choice 2–8 run is exploratory and is not included in the qualifying tally.

The simulation measures the current three policies under the recorded rules and seed. It is not a forecast of the broader player population, and one ten-series human check is a small qualitative sample. Balance conclusions should therefore be read with the seed, policy definitions, and sample size—not as a guarantee of equal outcomes in every match.

## Local data and audio

Leaderboard entries and the sound preference use versioned browser `localStorage` keys. No account is required; if storage is unavailable, the game remains playable but scores do not persist. Sound is synthesized locally with the Web Audio API, starts muted, and is optional.